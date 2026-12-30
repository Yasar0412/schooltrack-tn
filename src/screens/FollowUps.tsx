'use client';

import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { useEffect, useState } from 'react';
import { fmt, TODAY } from '@/lib/utils';
import { updateFollowUpCompletion, deleteFollowUp } from '@/actions/schools';
import { Avatar, Chip, Item, Page, Sub, Tag, Top, Spinner } from '@/components/ui';

type FollowUpFilter =
  | 'All'
  | 'Pending'
  | 'Overdue'
  | 'Today'
  | 'Upcoming'
  | 'Completed';

const group = (date: string) => {
  const today = new Date(`${TODAY}T00:00:00`);
  const followUpDate = new Date(`${date}T00:00:00`);

  const diffDays = Math.round(
    (followUpDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays < 0) return 'Overdue';
  if (diffDays === 0) return `Today • ${fmt(date)}`;
  if (diffDays === 1) return `Tomorrow • ${fmt(date)}`;
  if (diffDays <= 7) return 'This Week';
  if (diffDays <= 14) return 'Next Week';

  return 'Later';
};

export default function FollowUps() {
  const { schools, refreshSchools } = useStore();
  const router = useRouter();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FollowUpFilter>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/auth/session', { cache: 'no-store' })
      .then((r) => r.json())
      .then((data) => setIsAdmin(data.authenticated && data.user?.role === 'admin'))
      .catch(() => setIsAdmin(false));
  }, []);

  async function handleDeleteFollowUp(visitId: string) {
    if (!window.confirm('Delete this follow-up reminder? The visit record will be kept.')) return;
    try {
      setDeletingId(visitId);
      await deleteFollowUp(visitId);
      await refreshSchools();
      setSelectedId((current) => (current === visitId ? null : current));
    } catch (error) {
      console.error(error);
      alert('Unable to delete follow-up.');
    } finally {
      setDeletingId(null);
    }
  }

  const [completedOverrides, setCompletedOverrides] = useState<
    Record<string, boolean>
  >({});

  const [saving, setSaving] = useState<string[]>([]);

  const all = schools
    .flatMap((s) =>
      s.visits
        .filter((v) => v.followUp)
        .map((v) => ({ ...v, s }))
    )
    .sort((a, b) => a.followUp.localeCompare(b.followUp));

  const selected = all.find((v) => v.id === selectedId);

  const isCompleted = (id: string, defaultValue: boolean) =>
    completedOverrides[id] ?? defaultValue;

  const isOverdue = (v: (typeof all)[number]) =>
    v.followUp < TODAY && !isCompleted(v.id, v.followUpCompleted);

  const isToday = (v: (typeof all)[number]) =>
    v.followUp === TODAY && !isCompleted(v.id, v.followUpCompleted);

  const isUpcoming = (v: (typeof all)[number]) =>
    v.followUp > TODAY && !isCompleted(v.id, v.followUpCompleted);

  const counts = {
    All: all.length,
    Pending: all.filter((v) => !isCompleted(v.id, v.followUpCompleted)).length,
    Overdue: all.filter(isOverdue).length,
    Today: all.filter(isToday).length,
    Upcoming: all.filter(isUpcoming).length,
    Completed: all.filter((v) => isCompleted(v.id, v.followUpCompleted)).length,
  };

  const filteredByStatus = all.filter((v) => {
    const completed = isCompleted(v.id, v.followUpCompleted);

    switch (filter) {
      case 'Pending':
        return !completed;

      case 'Overdue':
        return isOverdue(v);

      case 'Today':
        return isToday(v);

      case 'Upcoming':
        return isUpcoming(v);

      case 'Completed':
        return completed;

      case 'All':
      default:
        return true;
    }
  });

  const filtered = filteredByStatus.filter((v) => {
    const q = search.toLowerCase().trim();

    if (!q) return true;

    return [
      v.s.name,
      v.s.town,
      v.s.district,
      v.s.phone,
      v.s.person,
      v.person,
      v.event,
      v.lead,
      v.notes,
      v.followUp,
      v.date,
    ]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(q));
  });

  const toggle = async (id: string, currentValue: boolean) => {
    if (saving.includes(id)) return;

    const newValue = !currentValue;

    // Optimistically update UI
    setCompletedOverrides((prev) => ({
      ...prev,
      [id]: newValue,
    }));

    setSaving((prev) => [...prev, id]);

    try {
      await updateFollowUpCompletion(id, newValue);
      await refreshSchools();
      setCompletedOverrides((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      await refreshSchools();
      setCompletedOverrides((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    } catch (error) {
      console.error('Failed to update follow-up:', error);

      // Revert if saving fails
      setCompletedOverrides((prev) => ({
        ...prev,
        [id]: currentValue,
      }));

      alert('Failed to update follow-up. Please try again.');
    } finally {
      setSaving((prev) => prev.filter((item) => item !== id));
    }
  };

  const filters: FollowUpFilter[] = [
    'All',
    'Pending',
    'Overdue',
    'Today',
    'Upcoming',
    'Completed',
  ];

  const handleBack = () => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push('/');
    }
  };

  return (
    <>
      <Top
        title="Follow-ups"
        back={handleBack}
      />

      <Page>
        {/* Search */}
        <div className="mb-4">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2">
              🔍
            </span>

            <input
              type="text"
              placeholder="Search school, town, contact, follow-up..."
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

        {/* Quick Filters */}
        <div className="mb-3 flex flex-wrap gap-2">
          {filters.map((f) => (
            <Chip
              key={f}
              on={filter === f}
              onClick={() => setFilter(f)}
            >
              {f} ({counts[f]})
            </Chip>
          ))}
        </div>

        {selected && (
          <section className="mb-4 rounded-2xl border border-brand/30 bg-card p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold">Follow-up details</h2>
              <button type="button" onClick={() => setSelectedId(null)} className="rounded-lg px-3 py-1 text-sm text-brand">Close ✕</button>
            </div>
            <h3 className="text-lg font-semibold">{selected.s.name}</h3>
            <p className="mt-1 text-sm text-muted">{selected.s.town}, {selected.s.district}</p>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div><p className="text-muted">Due date</p><p className="font-semibold">{fmt(selected.followUp)}</p></div>
              <div><p className="text-muted">Status</p><p className="font-semibold">{isCompleted(selected.id, selected.followUpCompleted) ? 'Completed' : selected.followUp < TODAY ? 'Overdue' : selected.followUp === TODAY ? 'Due today' : 'Upcoming'}</p></div>
              <div><p className="text-muted">Visit date</p><p className="font-semibold">{fmt(selected.date)}</p></div>
              <div><p className="text-muted">Purpose</p><p className="font-semibold">{selected.event || '—'}</p></div>
              <div><p className="text-muted">Outcome</p><p className="font-semibold">{selected.lead || '—'}</p></div>
              <div><p className="text-muted">Contact</p><p className="font-semibold">{selected.person || selected.s.person || 'Not provided'}</p></div>
            </div>
            {selected.notes && <div className="mt-3"><p className="text-sm text-muted">Notes</p><p className="text-sm">{selected.notes}</p></div>}
            <button type="button" disabled={saving.includes(selected.id)} onClick={() => toggle(selected.id, isCompleted(selected.id, selected.followUpCompleted))} className="mt-4 w-full rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">
              {isCompleted(selected.id, selected.followUpCompleted) ? 'Mark as pending' : 'Mark as completed'}
            </button>
          </section>
        )}

        {/* Follow-up List */}
        {filtered.length > 0 ? (
          filtered.map((v, i) => {
            const currentGroup = group(v.followUp);
            const completed = isCompleted(v.id, v.followUpCompleted);

            return (
              <div key={v.id}>
                {(i === 0 ||
                  group(filtered[i - 1].followUp) !== currentGroup) && (
                  <div className="mt-3">
                    <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
                      {currentGroup}
                    </div>
                  </div>
                )}

                <div className="flex min-w-0 flex-col gap-2 border-b border-line py-3">
                  <div className="grid min-w-0 grid-cols-[auto_auto_minmax(0,1fr)] items-start gap-3">
                    <input
                      type="checkbox"
                      className="mt-1"
                      checked={completed}
                      disabled={saving.includes(v.id)}
                      onChange={() => toggle(v.id, completed)}
                      aria-label={`Mark ${v.s.name} follow-up ${completed ? 'incomplete' : 'completed'}`}
                    />

                    <Avatar />

                    <div className="min-w-0">
                      <div
                        className="min-w-0 cursor-pointer"
                        onClick={() => setSelectedId(v.id)}
                      >
                        <b className={`block break-words text-sm leading-5 ${completed ? 'line-through opacity-50' : ''}`}>
                          {v.s.name}
                        </b>
                        <Sub>{v.s.town}, {v.s.district}</Sub>
                        <Sub>{v.event} • {fmt(v.followUp)}</Sub>
                      </div>
                      <div className="mt-1.5">
                        <Tag
                          t={
                            completed
                              ? 'Completed'
                              : v.followUp < TODAY
                                ? 'Overdue'
                                : v.followUp === TODAY
                                  ? 'Follow-up'
                                  : 'Interested'
                          }
                        />
                      </div>
                    </div>
                  </div>

                  {isAdmin && (
                    <div className="flex w-full justify-end border-t border-line/60 pt-1">
                      <button
                        type="button"
                        className="min-h-10 rounded-lg px-3 py-2 text-sm font-semibold text-red-600 disabled:opacity-50"
                        disabled={deletingId !== null}
                        onClick={() => handleDeleteFollowUp(v.id)}
                      >
                        {deletingId === v.id ? <><Spinner className="mr-1 align-middle" />Deleting...</> : 'Delete follow-up'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="py-10 text-center text-sm text-muted">
            {search
              ? 'No matching follow-ups found'
              : filter === 'All'
                ? 'No follow-ups scheduled'
                : `No ${filter.toLowerCase()} follow-ups`}
          </div>
        )}
      </Page>
    </>
  );
}