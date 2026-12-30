'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { LoadingScreen } from '@/components/ui';

export default function AuthGate({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const hasVerifiedSession = useRef(false);

  useEffect(() => {
    if (path === '/login') {
      hasVerifiedSession.current = false;
      setAuthenticated(false);
      setChecking(false);
      return;
    }

    // The root layout stays mounted while navigating. Reuse the verified
    // session instead of showing a blocking loader for every route change.
    if (hasVerifiedSession.current) return;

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
          hasVerifiedSession.current = true;
          setAuthenticated(true);
          setChecking(false);
        } else {
          setAuthenticated(false);
          setChecking(false);
          router.replace('/login');
        }
      } catch {
        if (!cancelled) {
          setAuthenticated(false);
          setChecking(false);
          router.replace('/login');
        }
      }
    }

    void checkSession();

    return () => {
      cancelled = true;
    };
  }, [path, router]);

  if (path === '/login') return <>{children}</>;

  if (checking || !authenticated) {
    return <LoadingScreen label="Checking your session..." />;
  }

  return <>{children}</>;
}
