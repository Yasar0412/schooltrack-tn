import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { pushSubscriptions } from "@/lib/db/schema";
import { getSession } from "@/lib/auth";

export const runtime = "nodejs";

function featureEnabled() {
  return process.env.ENABLE_FOLLOW_UP_PUSH === "true";
}

export async function GET(request: Request) {
  if (!featureEnabled()) {
    return NextResponse.json({ error: "Follow-up notifications are disabled." }, { status: 404 });
  }

  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const endpoint = new URL(request.url).searchParams.get("endpoint");
  if (!endpoint) return NextResponse.json({ registered: false });

  const [subscription] = await db
    .select({ id: pushSubscriptions.id })
    .from(pushSubscriptions)
    .where(and(eq(pushSubscriptions.endpoint, endpoint), eq(pushSubscriptions.userId, session.id)))
    .limit(1);

  return NextResponse.json({ registered: Boolean(subscription) });
}

export async function POST(request: Request) {
  if (!featureEnabled()) {
    return NextResponse.json({ error: "Follow-up notifications are disabled." }, { status: 404 });
  }

  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const endpoint = body?.endpoint;
  const p256dh = body?.keys?.p256dh;
  const auth = body?.keys?.auth;

  if (
    typeof endpoint !== "string" ||
    !endpoint.startsWith("https://") ||
    typeof p256dh !== "string" ||
    typeof auth !== "string"
  ) {
    return NextResponse.json({ error: "Invalid push subscription" }, { status: 400 });
  }

  await db
    .insert(pushSubscriptions)
    .values({ userId: session.id, endpoint, p256dh, auth })
    .onConflictDoUpdate({
      target: pushSubscriptions.endpoint,
      set: { userId: session.id, p256dh, auth, updatedAt: new Date() },
    });

  return NextResponse.json({ success: true });
}

export async function DELETE(request: Request) {
  if (!featureEnabled()) {
    return NextResponse.json({ error: "Follow-up notifications are disabled." }, { status: 404 });
  }

  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const endpoint = body?.endpoint;
  if (typeof endpoint !== "string") {
    return NextResponse.json({ error: "Invalid endpoint" }, { status: 400 });
  }

  await db
    .delete(pushSubscriptions)
    .where(and(eq(pushSubscriptions.endpoint, endpoint), eq(pushSubscriptions.userId, session.id)));

  return NextResponse.json({ success: true });
}
