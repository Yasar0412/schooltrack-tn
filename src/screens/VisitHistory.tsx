'use client';

import { useRouter } from 'next/navigation';
import type { School } from '@/lib/types';
import { fmt } from '@/lib/utils';
import { useStore } from '@/lib/store';
import { useEffect, useState } from 'react';
import { deleteVisit } from '@/actions/schools';
import { NotFound, Avatar, Btn, Card, Page, Sub, Tag, Top, Spinner } from '@/components/ui';

function History({ s }: { s: School }) {
  const router = useRouter();
  const { refreshSchools } = useStore();
  const [search, setSearch] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/auth/session', { cache: 'no-store' })
      .then((response) => response.json())
      .then((data) => setIsAdmin(data.authenticated && data.user?.role === 'admin'))
      .catch(() => setIsAdmin(false));
  }, []);

  async function handleDeleteVisit(visitId: string) {
    if (!window.confirm('Delete this visit permanently?')) return;
    try {
      setDeletingId(visitId);
      await deleteVisit(visitId);
      await refreshSchools();
    } catch (error) {
      console.error(error);
      alert('Unable to delete visit.');
    } finally {
      setDeletingId(null);
    }
  }

  const back = () => router.back();

  const filteredVisits = s.visits.filter((v) => {
    const q = search.toLowerCase().trim();

    if (!q) return true;

    return [
      v.event,
      v.lead,
      v.notes,
      v.date,
      fmt(v.date),
    ]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(q));
  });

  return (
    <>
      <Top title="Visit History" back={back} />

      <Page>
        {/* School Information */}
        <Card className="flex items-center gap-3">
          <Avatar />
          <div>
            <b>{s.name}</b>
            <Sub>
              {s.town}, {s.district}
            </Sub>
          </div>
        </Card>

        {/* Search */}
        <div className="my-4">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2">
              🔍
            </span>

            <input
              type="text"
              placeholder="Search event, notes, status..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-border bg-card py-3 pl-10 pr-10 text-sm outline-none focus:border-brand"
            />

            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2"
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>
        </div>

        {/* Visit Timeline */}
        {filteredVisits.length > 0 ? (
          <div className="my-4 ml-2 border-l-2 border-brand-light pl-4">
            {filteredVisits.map((v) => (
              <Card key={v.id} className="mb-3">
                <div className="flex items-center justify-between gap-2">
                  <b>{fmt(v.date)}</b>
                  {isAdmin && (
                    <button
                      type="button"
                      className="text-xs font-semibold text-red-600"
                      disabled={deletingId !== null}
                      onClick={() => handleDeleteVisit(v.id)}
                    >
                      {deletingId === v.id ? <><Spinner className="mr-1 align-middle" />Deleting...</> : 'Delete visit'}
                    </button>
                  )}
                </div>

                <div>{v.event}</div>

                <Tag t={v.lead} />

                {v.notes && (
                  <p className="mt-1 text-xs text-muted">{v.notes}</p>
                )}
              </Card>
            ))}
          </div>
        ) : (
          <div className="py-10 text-center text-sm text-muted">
            {search
              ? 'No matching visits found'
              : 'No visits recorded yet'}
          </div>
        )}

        {/* Add Visit */}
        <Btn onClick={() => router.push(`/schools/${s.id}/visits/new`)}>
          + Add Visit
        </Btn>
      </Page>
    </>
  );
}

export default function VisitHistory({ id }: { id: string }) {
  const { getSchool } = useStore();
  const s = getSchool(id);

  return s ? <History s={s} /> : <NotFound />;
}