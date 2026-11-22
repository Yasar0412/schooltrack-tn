'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { fmt } from '@/lib/utils';
import { Avatar, Chip, Item, Page, Sub, Tag, Top } from '@/components/ui';

export default function Visits() {
  const { schools } = useStore();
  const router = useRouter();

  const [search, setSearch] = useState('');
  const [period, setPeriod] = useState<'all' | 'month'>('all');

  const all = schools
    .flatMap((s) => s.visits.map((v) => ({ ...v, s })))
    .sort((a, b) => b.date.localeCompare(a.date));

  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(
    now.getMonth() + 1
  ).padStart(2, '0')}`;

  const thisMonth = all.filter((v) => v.date.startsWith(currentMonth));

  const periodVisits = period === 'month' ? thisMonth : all;

  const filtered = periodVisits.filter((v) => {
    const q = search.toLowerCase().trim();

    if (!q) return true;

    return [
      v.s.name,
      v.s.town,
      v.s.district,
      v.event,
      v.lead,
      v.person,
      v.notes,
      v.date,
    ]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(q));
  });

  return (
    <>
      <Top title="Visits" />

      <Page>
        {/* Search */}
        <div className="mb-4">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2">
              🔍
            </span>

            <input
              type="text"
              placeholder="Search school, town, contact, lead..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-border bg-card py-3 pl-10 pr-10 text-sm outline-none focus:border-brand"
            />

            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                ×
              </button>
            )}
          </div>
        </div>

        {/* Visit Filters */}
       <div className="mb-3 flex gap-2">
          <Chip
            on={period === 'all'}
            onClick={() => setPeriod('all')}
          >
            All ({all.length})
          </Chip>

          <Chip
            on={period === 'month'}
            onClick={() => setPeriod('month')}
          >
            This Month ({thisMonth.length})
          </Chip>
        </div>

        {/* Visit List */}
        {filtered.length > 0 ? (
          filtered.map((v) => (
            <Item
              key={v.id}
              onClick={() => router.push(`/schools/${v.s.id}/visits`)}
            >
              <Avatar />

              <div className="flex-1">
                <b>{v.s.name}</b>
                <Sub>{fmt(v.date)}</Sub>
                <Sub>{v.event}</Sub>
              </div>

              <Tag t={v.lead} />
            </Item>
          ))
        ) : (
          <div className="py-10 text-center text-sm text-muted">
            {search
              ? 'No matching visits found'
              : period === 'month'
                ? 'No visits this month'
                : 'No visits recorded yet'}
          </div>
        )}
      </Page>

      {/* Add Visit */}
      <Link
        href="/visits/new"
        aria-label="Add visit"
        className="fixed bottom-20 right-[max(1rem,calc(50%-194px))] grid h-[52px] w-[52px] place-items-center rounded-full bg-brand text-3xl text-white no-underline shadow-lg shadow-brand/40"
      >
        +
      </Link>
    </>
  );
}