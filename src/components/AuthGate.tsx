'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { LoadingScreen } from '@/components/ui';

export default function AuthGate({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();

  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    // Login page is public
    if (path === '/login') {
      setChecking(false);
      return;
    }

    let cancelled = false;

    async function checkSession() {
      setChecking(true);

      try {
        const response = await fetch('/api/auth/session', {
          cache: 'no-store',
        });

        const data = await response.json();

        if (cancelled) return;

        if (data.authenticated) {
          setAuthenticated(true);
          setChecking(false);
        } else {
          setAuthenticated(false);
          router.replace('/login');
        }
      } catch {
        if (!cancelled) {
          setAuthenticated(false);
          router.replace('/login');
        }
      }
    }

    checkSession();

    return () => {
      cancelled = true;
    };
  }, [path, router]);

  if (path === '/login') {
    return <>{children}</>;
  }

  if (checking || !authenticated) {
    return <LoadingScreen label="Checking your session..." />;
  }

  return <>{children}</>;
}