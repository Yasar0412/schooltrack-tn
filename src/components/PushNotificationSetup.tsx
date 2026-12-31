'use client';

import { useState } from "react";

function decodeBase64Url(value: string) {
  const padding = "=".repeat((4 - (value.length % 4)) % 4);
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  return Uint8Array.from(raw, (char) => char.charCodeAt(0));
}

export default function PushNotificationSetup() {
  if (process.env.NEXT_PUBLIC_ENABLE_FOLLOW_UP_PUSH !== "true") return null;
  return <PushNotificationSetupEnabled />;
}

function PushNotificationSetupEnabled() {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  const enable = async () => {
    setBusy(true);
    setStatus("");

    try {
      if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
        throw new Error("Push notifications are not supported by this browser.");
      }

      const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!publicKey) {
        throw new Error("Push notifications are not configured yet. VAPID public key is missing.");
      }

      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        throw new Error("Notification permission was not granted.");
      }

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
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error || "Could not save this device.");
      }

      setStatus("This device is registered for SchoolTrack notifications.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not enable notifications.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mb-4 rounded-xl border border-line bg-card p-4">
      <h2 className="font-semibold">Follow-up notifications</h2>
      <p className="mt-1 text-sm text-muted">
        Register this phone to receive SchoolTrack follow-up reminders.
      </p>
      <button
        type="button"
        onClick={enable}
        disabled={busy}
        className="mt-3 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
      >
        {busy ? "Enabling..." : "Enable notifications on this device"}
      </button>
      {status && <p role="status" className="mt-2 text-sm">{status}</p>}
    </section>
  );
}
