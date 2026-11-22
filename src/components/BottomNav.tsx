'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cx } from './ui';

const TABS = [['/', '🏠', 'Home'], ['/schools', '🏫', 'Schools'], ['/visits', '🕘', 'Visits'], ['/leads', '👥', 'Leads'], ['/reports', '📊', 'Reports']];

export default function BottomNav() {
  const path = usePathname();
  return (
    <nav className="fixed bottom-0 left-1/2 flex w-full max-w-frame -translate-x-1/2 border-t border-line bg-white py-2">
      {TABS.map(([href, icon, label]) => (
        <Link key={href} href={href} className={cx('flex-1 text-center text-[11px] no-underline', path === href ? 'font-bold text-brand' : 'text-muted')}>
          <span className="block text-xl">{icon}</span>{label}
        </Link>
      ))}
    </nav>
  );
}
