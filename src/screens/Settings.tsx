'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, Item, Page, Sub, Top } from '@/components/ui';
import PushNotificationSetup from '@/components/PushNotificationSetup';

type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: string;
};

const APP_VERSION = '0.1.0';

export default function Settings() {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAbout, setShowAbout] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/auth/session', { cache: 'no-store' })
      .then((response) => response.json())
      .then((data) => {
        if (!cancelled) setUser(data.authenticated ? data.user : null);
      })
      .catch(() => {
        if (!cancelled) setUser(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const isAdmin = user?.role === 'admin';

  return (
    <>
      <Top title="Settings" back={() => router.back()} />
      <Page>
        <Card className="mb-4 flex items-center gap-3">
          {loading ? (
            <Sub>Loading account...</Sub>
          ) : user ? (
            <>
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand font-bold text-white">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <b>{user.name}</b>
                <Sub>{user.email}</Sub>
              </div>
              <span className="rounded-full bg-brand-light px-3 py-1 text-xs font-semibold capitalize text-brand">
                {user.role}
              </span>
            </>
          ) : (
            <Sub>Unable to load account information.</Sub>
          )}
        </Card>

        <PushNotificationSetup />

        {isAdmin && (
          <Item>
            <span className="flex-1">⬇ Export Data (Excel)</span>›
          </Item>
        )}

        <button
          type="button"
          onClick={() => setShowAbout(true)}
          className="flex w-full items-center gap-3 border-b border-line py-3 text-left"
        >
          <span className="flex-1">ⓘ About</span>›
        </button>

        {showAbout && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-5" onClick={() => setShowAbout(false)}>
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="about-title"
              className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl"
              onClick={(event) => event.stopPropagation()}
            >
              <h2 id="about-title" className="text-lg font-bold">About SchoolTrack TN</h2>
              <p className="mt-3 text-sm text-muted">Current app version</p>
              <p className="mt-1 text-xl font-semibold text-brand">v{APP_VERSION}</p>
              <button type="button" onClick={() => setShowAbout(false)} className="mt-5 w-full rounded-xl bg-brand px-4 py-3 font-semibold text-white">
                Close
              </button>
            </section>
          </div>
        )}
      </Page>
    </>
  );
}
