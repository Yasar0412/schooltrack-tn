'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { cx } from './ui';
import { logoutAction } from "@/actions/auth";

const TABS = [
  ['/', '🏠', 'Dashboard'],
  ['/schools', '🏫', 'Schools'],
  ['/visits', '🕘', 'Visits'],
  ['/leads', '👥', 'Leads'],
  ['/reports', '📊', 'Reports'],
  ['/settings', '⚙️', 'Settings'],
];

export default function Sidebar() {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const closeMenu = () => setOpen(false);

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setOpen(true)}
        style={{top:"0.5rem"}}
        className="fixed left-4 z-50 flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-white shadow-sm md:hidden"
        aria-label="Open navigation menu"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M3 6H21M3 12H21M3 18H21"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {/* Mobile backdrop */}
      {open && (
        <button
          onClick={closeMenu}
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          aria-label="Close navigation menu"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cx(
          'fixed left-0 top-0 z-50 flex h-screen w-64 flex-col border-r border-line bg-white transition-transform duration-300',
          open ? 'translate-x-0' : '-translate-x-full',
          'md:translate-x-0'
        )}
      >
        {/* Logo */}
        <div className="flex h-20 items-center gap-3 border-b border-line px-6">
          <span className="text-2xl">🎓</span>
          <div>
            <div className="font-bold text-brand">SchoolTrack TN</div>
            <div className="text-xs text-muted">School Visit Management</div>
          </div>

          <button
            onClick={closeMenu}
            className="ml-auto text-xl text-muted md:hidden"
            aria-label="Close menu"
          >
            ×
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 px-4 py-6">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-muted">
            Menu
          </p>

          <nav className="space-y-1">
            {TABS.map(([href, icon, label]) => {
              const active =
                href === '/'
                  ? path === '/'
                  : path === href || path.startsWith(`${href}/`);

              return (
                <Link
                  key={href}
                  href={href}
                  onClick={closeMenu}
                  className={cx(
                    'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium no-underline transition-colors',
                    active
                      ? 'bg-brand-light text-brand'
                      : 'text-muted hover:bg-gray-50 hover:text-gray-900'
                  )}
                >
                  <span className="text-lg">{icon}</span>
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Logout area */}
        <div className="border-t border-line p-4">
          <button
            onClick={async () => {
              await logoutAction();
              router.replace("/login");
              router.refresh();
            }}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
          >
            <span className="text-lg">🚪</span>
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
