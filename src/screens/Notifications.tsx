'use client';

import { useCallback, useEffect, useState } from "react";
import { Btn, Card, Page, Sub, Top } from "@/components/ui";

type ActivityItem = {
  id: string;
  reminderType: string;
  followUpDate: string;
  sentAt: string;
  schoolName: string;
};

function decodeBase64Url(value: string) {
  const padding = "=".repeat((4 - (value.length % 4)) % 4);
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  return Uint8Array.from(raw, (char) => char.charCodeAt(0));
}

function formatDate(value: string) {
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return value;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

function reminderLabel(type: string) {
  if (type === "tomorrow") return "Due tomorrow";
  if (type === "today") return "Due today";
  if (type === "overdue") return "Overdue";
  return type;
}

export default function Notifications() {
  const [supported, setSupported] = useState<boolean | null>(null);
  const [permission, setPermission] = useState("unknown");
  const [subscribed, setSubscribed] = useState(false);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setMessage("");

    try {
      const available =
        typeof window !== "undefined" &&
        "serviceWorker" in navigator &&
        "PushManager" in window &&
        "Notification" in window;
      setSupported(available);

      if (available) {
        setPermission(Notification.permission);
        const registration = await navigator.serviceWorker.getRegistration("/");
        const subscription = registration ? await registration.pushManager.getSubscription() : null;
        if (subscription) {
          const statusResponse = await fetch(
            `/api/push/subscription?endpoint=${encodeURIComponent(subscription.endpoint)}`,
            { cache: "no-store" }
          );
          if (statusResponse.ok) {
            const status = await statusResponse.json();
            setSubscribed(Boolean(status.registered));
          } else {
            setSubscribed(false);
          }
        } else {
          setSubscribed(false);
        }
      } else {
        setSubscribed(false);
      }

      const response = await fetch("/api/push/activity", { cache: "no-store" });
      if (response.ok) {
        const result = await response.json();
        setActivity(Array.isArray(result.activity) ? result.activity : []);
      } else if (response.status === 404) {
        setMessage("Follow-up notifications are currently disabled for this deployment.");
      } else if (response.status === 401) {
        setMessage("Please sign in again to view notification activity.");
      } else {
        setMessage("Could not load notification activity. Please try again.");
      }
    } catch {
      setMessage("Could not check notification settings right now. Please refresh the page.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const enable = async () => {
    setBusy(true);
    setMessage("");

    try {
      if (!supported) throw new Error("Push notifications are not supported by this browser.");
      const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!publicKey) throw new Error("The push notification public key is missing from this deployment.");

      const result = await Notification.requestPermission();
      setPermission(result);
      if (result !== "granted") throw new Error("Notification permission was not granted.");

      const registration = await navigator.serviceWorker.register("/sw.js");
      const subscription =
        (await registration.pushManager.getSubscription()) ||
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: decodeBase64Url(publicKey),
        }));

      const response = await fetch("/api/push/subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(subscription.toJSON()),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Could not register this device.");
      }

      setSubscribed(true);
      setMessage("This device is registered for SchoolTrack follow-up reminders.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not enable notifications.");
    } finally {
      setBusy(false);
    }
  };

  const disable = async () => {
    setBusy(true);
    setMessage("");

    try {
      const registration = await navigator.serviceWorker.getRegistration("/");
      const subscription = registration ? await registration.pushManager.getSubscription() : null;
      if (subscription) {
        const response = await fetch("/api/push/subscription", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: subscription.endpoint }),
        });
        if (!response.ok) throw new Error("Could not remove this device from SchoolTrack.");
        await subscription.unsubscribe();
      }
      setSubscribed(false);
      setMessage("This device has been unsubscribed from SchoolTrack reminders.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not disable notifications.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Top title="Notifications" />
      <Page>
        <p className="mb-3 text-sm text-muted">
          Manage this device and review follow-up reminders sent by SchoolTrack.
        </p>

        <Card className="mb-3">
          <div className="flex items-start gap-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-light text-xl">🔔</div>
            <div className="min-w-0 flex-1">
              <h2 className="font-semibold">This device</h2>
              <Sub>Push notification registration</Sub>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-muted">Browser support</span>
                  <b>{supported === null ? "Checking…" : supported ? "Supported" : "Not supported"}</b>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-muted">Permission</span>
                  <b className="capitalize">{permission}</b>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-muted">Registration</span>
                  <b>{loading ? "Checking…" : subscribed ? "Registered" : "Not registered"}</b>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4">
            {subscribed ? (
              <Btn variant="outline" disabled={busy} onClick={disable}>
                {busy ? "Updating…" : "Turn off on this device"}
              </Btn>
            ) : (
              <Btn disabled={busy || supported === false} onClick={enable}>
                {busy ? "Enabling…" : "Enable notifications"}
              </Btn>
            )}
          </div>
          {message && <p role="status" className="mt-3 text-sm text-muted">{message}</p>}
        </Card>

        <Card className="mb-4">
          <h2 className="font-semibold">When will reminders arrive?</h2>
          <p className="mt-1 text-sm text-muted">
            SchoolTrack checks incomplete visit follow-ups and sends reminders for items due tomorrow, due today, or overdue. Notifications are sent by the scheduled reminder service; registering this device does not send a test notification.
          </p>
        </Card>

        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-semibold">Recent reminder activity</h2>
          <button onClick={() => void refresh()} disabled={loading} className="text-sm font-semibold text-brand disabled:opacity-50">
            Refresh
          </button>
        </div>

        {loading ? (
          <Card><p className="text-sm text-muted">Loading reminder activity…</p></Card>
        ) : activity.length === 0 ? (
          <Card>
            <div className="py-4 text-center">
              <div className="mb-2 text-2xl">📭</div>
              <b className="text-sm">No reminders sent yet</b>
              <p className="mt-1 text-xs text-muted">
                Successfully delivered follow-up reminders will appear here.
              </p>
            </div>
          </Card>
        ) : (
          <div className="space-y-2">
            {activity.map((item) => (
              <Card key={item.id}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <b className="block truncate text-sm">{item.schoolName}</b>
                    <Sub>{reminderLabel(item.reminderType)} · Follow-up {formatDate(item.followUpDate)}</Sub>
                  </div>
                  <span className="shrink-0 text-xs text-muted">{formatDate(item.sentAt)}</span>
                </div>
              </Card>
            ))}
          </div>
        )}
        {message && !loading && activity.length === 0 && <p className="mt-2 text-xs text-muted">{message}</p>}
      </Page>
    </>
  );
}
