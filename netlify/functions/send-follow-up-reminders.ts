import { and, eq, isNotNull } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { pushNotificationLogs, pushSubscriptions, schools, visits } from "../../src/lib/db/schema";

type WebPushClient = {
  setVapidDetails(subject: string, publicKey: string, privateKey: string): void;
  sendNotification(
    subscription: { endpoint: string; keys: { p256dh: string; auth: string } },
    payload: string,
    options?: { TTL?: number }
  ): Promise<unknown>;
};

function indiaDateString(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function addDays(date: string, days: number) {
  const [year, month, day] = date.split("-").map(Number);
  const value = new Date(Date.UTC(year, month - 1, day + days));
  return value.toISOString().slice(0, 10);
}

function reminderFor(followUpDate: string, today: string) {
  if (followUpDate === addDays(today, 1)) return "tomorrow" as const;
  if (followUpDate === today) return "today" as const;
  if (followUpDate < today) return "overdue" as const;
  return null;
}

export default async function handler() {
  if (process.env.ENABLE_FOLLOW_UP_PUSH !== "true") {
    return new Response("Follow-up push notifications are disabled.", { status: 200 });
  }

  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT;

  if (!publicKey || !privateKey || !subject) {
    console.error("Push reminders skipped: VAPID environment variables are incomplete.");
    return new Response("VAPID configuration is incomplete.", { status: 500 });
  }

  // Load web-push at runtime. Netlify emits this scheduled function as CJS,
  // so a static require() fails when the installed package is ESM.
  const webPushModule = await import("web-push");
  const webpush = (webPushModule.default ?? webPushModule) as WebPushClient;
  webpush.setVapidDetails(subject, publicKey, privateKey);

  const today = indiaDateString();
  const [pendingVisits, subscriptions] = await Promise.all([
    db
      .select({
        id: visits.id,
        followUpDate: visits.followUpDate,
        schoolName: schools.name,
      })
      .from(visits)
      .innerJoin(schools, eq(visits.schoolId, schools.id))
      .where(and(eq(visits.followUpCompleted, false), isNotNull(visits.followUpDate))),
    db.select().from(pushSubscriptions),
  ]);

  let sent = 0;
  let skipped = 0;
  let failed = 0;

  for (const visit of pendingVisits) {
    if (!visit.followUpDate) continue;
    const reminderType = reminderFor(visit.followUpDate, today);
    if (!reminderType) continue;

    const title =
      reminderType === "tomorrow"
        ? "Follow-up tomorrow"
        : reminderType === "today"
          ? "Follow-up due today"
          : "Overdue follow-up";
    const body =
      reminderType === "tomorrow"
        ? `${visit.schoolName}: follow-up is scheduled for tomorrow.`
        : reminderType === "today"
          ? `${visit.schoolName}: follow-up is scheduled for today.`
          : `${visit.schoolName}: this follow-up is overdue.`;

    for (const subscription of subscriptions) {
      const claimed = await db
        .insert(pushNotificationLogs)
        .values({
          subscriptionId: subscription.id,
          visitId: visit.id,
          reminderType,
          followUpDate: visit.followUpDate,
        })
        .onConflictDoNothing()
        .returning({ id: pushNotificationLogs.id });

      if (claimed.length === 0) {
        skipped += 1;
        continue;
      }

      try {
        await webpush.sendNotification(
          {
            endpoint: subscription.endpoint,
            keys: { p256dh: subscription.p256dh, auth: subscription.auth },
          },
          JSON.stringify({
            title,
            body,
            url: "/follow-ups",
            tag: `follow-up-${visit.id}-${reminderType}-${visit.followUpDate}`,
          }),
          { TTL: 60 }
        );
        sent += 1;
      } catch (error) {
        failed += 1;
        await db.delete(pushNotificationLogs).where(eq(pushNotificationLogs.id, claimed[0].id));

        const statusCode =
          typeof error === "object" && error !== null && "statusCode" in error
            ? Number((error as { statusCode: unknown }).statusCode)
            : 0;
        if (statusCode === 404 || statusCode === 410) {
          await db.delete(pushSubscriptions).where(eq(pushSubscriptions.id, subscription.id));
        } else {
          console.error("Push delivery failed:", error);
        }
      }
    }
  }

  return Response.json({
    date: today,
    sent,
    skipped,
    failed,
    visitsChecked: pendingVisits.length,
    devicesChecked: subscriptions.length,
  });
}

export const config = {
  schedule: "30 2 * * *",
};
