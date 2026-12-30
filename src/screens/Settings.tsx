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

const ROWS = [
  '🗂 Districts & Master Data',
  '⬇ Export Data (Excel)',
  '⚙ App Settings',
  'ⓘ About',
];

export default function Settings() {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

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

  return (
    <>
      <Top title="Settings" back={() => router.back()} />
      <Page>
        <PushNotificationSetup />
        <Card className="flex items-center gap-3">
          {loading ? (
            <Sub>Loading account...</Sub>
          ) : user ? (
            <>
              <div className="grid h-11 w-11 place-items-center rounded-full bg-brand font-bold text-white">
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
        {ROWS.map((row) => (
          <Item key={row}>
            <span className="flex-1">{row}</span>›
          </Item>
        ))}
      </Page>
    </>
  );
}
