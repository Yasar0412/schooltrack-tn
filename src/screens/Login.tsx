'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { loginAction } from '@/actions/auth';
import { Btn, Field, inputCls } from '@/components/ui';

export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setError('');
    setLoading(true);

    try {
      const result = await loginAction(email, password);

      if (result.success) {
        router.push('/');
        router.refresh();
      } else {
        setError(result.message || 'Not found');
      }
    } catch {
      setError('Unable to login. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-1 flex-col justify-center bg-gradient-to-b from-white to-brand-light">
      <div className="p-4">
        <div className="text-center text-6xl">🎓</div>

        <h1 className="my-1 text-center text-2xl font-bold text-brand">
          School Tracker
        </h1>

        <p className="text-center text-[13px] text-muted">
          School Visit & Lead Management
        </p>

        <div className="mt-6">
          <Field l="Email">
            <input
              className={inputCls}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              autoComplete="email"
            />
          </Field>

          <Field l="Password">
            <input
              className={inputCls}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !loading) {
                  handleLogin();
                }
              }}
            />
          </Field>
        </div>

        {error && (
          <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="h-4" />

        <Btn onClick={handleLogin}>
          {loading ? 'Logging in...' : 'Login'}
        </Btn>

        <p className="mt-4 text-center text-[13px] text-muted">
          Contact your administrator if you forgot your password.
        </p>
      </div>
    </div>
  );
}