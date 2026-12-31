import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { pushNotificationLogs, pushSubscriptions, schools, visits } from "@/lib/db/schema";
import { getSession } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  if (process.env.ENABLE_FOLLOW_UP_PUSH !== "true") {
    return NextResponse.json({ error: "Follow-up notifications are disabled." }, { status: 404 });
  }

  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const activity = await db
    .select({
      id: pushNotificationLogs.id,
      reminderType: pushNotificationLogs.reminderType,
      followUpDate: pushNotificationLogs.followUpDate,
      sentAt: pushNotificationLogs.sentAt,
      schoolName: schools.name,
    })
    .from(pushNotificationLogs)
    .innerJoin(pushSubscriptions, eq(pushNotificationLogs.subscriptionId, pushSubscriptions.id))
    .innerJoin(visits, eq(pushNotificationLogs.visitId, visits.id))
    .innerJoin(schools, eq(visits.schoolId, schools.id))
    .orderBy(desc(pushNotificationLogs.sentAt))
    .limit(30);

  return NextResponse.json({ activity });
}
