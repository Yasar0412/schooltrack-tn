'use client';

import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { useState } from 'react';
import { LEADS } from '@/lib/data';
import { fmt, lastVisit, tagOf, tel } from '@/lib/utils';
import { Avatar, Chip, Item, Page, Sub, Tag, Top } from '@/components/ui';

export default function Leads() {
  const { schools } = useStore();
  const router = useRouter();

  const [f, setF] = useState('All');
  const [search, setSearch] = useState('');

  const visited = schools.filter((s) => s.visits.length);

  const filtered = visited.filter((s) => {
    const matchesLead = f === 'All' || tagOf(s) === f;

    if (!matchesLead) return false;

    const q = search.toLowerCase().trim();

    if (!q) return true;

    const visitsText = s.visits
      .map((v) => [
        v.person,
        v.event,
        v.lead,
        v.notes,
        v.followUp,
        v.date,
      ])
      .flat()
      .filter(Boolean)
      .join(' ');

    return [
      s.name,
      s.town,
      s.district,
      s.phone,
      tagOf(s),
      visitsText,
    ]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(q));
  });

  return (
    <>
      <Top title="Leads" />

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

        {/* Lead Filters */}
        <div className="mb-3 flex flex-wrap gap-2">
          {['All', ...LEADS].map((l) => (
            <Chip
              key={l}
              on={f === l}
              onClick={() => setF(l)}
            >
              {l} (
              {l === 'All'
                ? visited.length
                : visited.filter((s) => tagOf(s) === l).length}
              )
            </Chip>
          ))}
        </div>

        {/* Leads List */}
        {filtered.length > 0 ? (
          filtered.map((s) => {
            const v = lastVisit(s);

            return (
              <Item
                key={s.id}
                onClick={() => router.push(`/schools/${s.id}`)}
              >
                <Avatar />

                <div className="flex-1">
                  <b>{s.name}</b>

                  <Sub>
                    {s.town}, {s.district}
                  </Sub>

                  <Tag t={tagOf(s)} />

                  <span className="text-xs text-muted">
                    {v?.followUp
                      ? `Follow-up: ${fmt(v.followUp)}`
                      : v?.notes}
                  </span>
                </div>

                <a
                  href={tel(s.phone)}
                  onClick={(e) => e.stopPropagation()}
                  aria-label={`Call ${s.name}`}
                  className="text-xl no-underline"
                >
                  📞
                </a>
              </Item>
            );
          })
        ) : (
          <div className="py-10 text-center text-sm text-muted">
            {search
              ? 'No matching leads found'
              : `No ${f === 'All' ? '' : f + ' '}leads found`}
          </div>
        )}
      </Page>
    </>
  );
}