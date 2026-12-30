"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { fmt, tagOf, TODAY } from "@/lib/utils";
import { Avatar, Btn, H3, Item, Page, Sub, Tag, Top } from "@/components/ui";

const Stat = ({
  n,
  label,
  icon,
  tone,
}: {
  n: number;
  label: string;
  icon: string;
  tone: string;
}) => (
  <div className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3 shadow-sm">
    <span
      className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl text-lg ${tone}`}
      aria-hidden
    >
      {icon}
    </span>
    <div className="min-w-0">
      <b className="block text-xl leading-tight text-ink">{n}</b>
      <span className="block truncate text-xs text-muted">{label}</span>
    </div>
  </div>
);

const FollowCount = ({
  n,
  label,
  cls,
}: {
  n: number;
  label: string;
  cls: string;
}) => (
  <div className={`rounded-xl border p-3 ${cls}`}>
    <b className="block text-xl leading-tight">{n}</b>
    <span className="text-xs">{label}</span>
  </div>
);

export default function Dashboard() {
  const [userName, setUserName] = useState("");
  const { schools } = useStore();
  const router = useRouter();

  // Only active (incomplete) follow-ups
  const allFollowUps = schools
    .flatMap((s) => s.visits.map((v) => ({ ...v, s })))
    .filter((v) => v.followUp && !v.followUpCompleted)
    .sort((a, b) => a.followUp.localeCompare(b.followUp));

  const overdueFollowUps = allFollowUps.filter((v) => v.followUp < TODAY);

  const todayFollowUps = allFollowUps.filter((v) => v.followUp === TODAY);

  const upcomingFollowUps = allFollowUps.filter((v) => v.followUp > TODAY);

  const visitedCount = schools.filter((s) => s.visits.length > 0).length;
  const notVisitedCount = schools.length - visitedCount;

  const successfulCount = schools.filter(
    (s) => tagOf(s) === "Successful",
  ).length;

  const visitProgress = schools.length
    ? Math.round((visitedCount / schools.length) * 100)
    : 0;

  const recentVisits = schools
    .flatMap((s) => s.visits.map((v) => ({ ...v, s })))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 2);

  useEffect(() => {
    async function loadUser() {
      const response = await fetch("/api/auth/session");
      const data = await response.json();

      if (data.authenticated && data.user?.name) {
        setUserName(data.user.name);
      }
    }

    loadUser();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();

    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "short",
  });

  const upcoming = [
    ...overdueFollowUps,
    ...todayFollowUps,
    ...upcomingFollowUps,
  ].slice(0, 5);

  return (
    <>
      <Top title="Dashboard" />

      <Page>
        {/* Greeting + coverage hero */}
        <section className="rounded-3xl bg-gradient-to-br from-brand to-[#9b7bff] p-4 text-white shadow-md">
          <p className="text-xs font-medium uppercase tracking-wide text-white/75">
            {today}
          </p>
          <h1 className="mt-1 text-xl font-bold leading-snug">
            {getGreeting()}
            {userName ? `, ${userName}` : ""} 👋
          </h1>
          <p className="mt-0.5 text-[13px] text-white/80">
            Here&apos;s your school summary
          </p>

          <div className="mt-4 rounded-2xl bg-white/15 p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-semibold">Visit coverage</span>
              <span className="text-sm font-bold">{visitProgress}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/25">
              <div
                className="h-full rounded-full bg-white transition-all duration-500"
                style={{ width: `${visitProgress}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-white/80">
              {visitedCount} of {schools.length} schools visited
            </p>
          </div>
        </section>

        {/* Key stats */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <Stat n={schools.length} label="Total Schools" icon="🏫" tone="bg-brand-light" />
          <Stat n={visitedCount} label="Visited" icon="✅" tone="bg-green-50" />
          <Stat n={notVisitedCount} label="Not Visited" icon="📍" tone="bg-orange-50" />
          <Stat n={successfulCount} label="Successful" icon="🏆" tone="bg-blue-50" />
        </div>

        {/* Quick actions */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <Btn className="min-h-12" onClick={() => router.push("/visits/new")}>
            + Add Visit
          </Btn>
          <Btn
            variant="ghost"
            className="min-h-12"
            onClick={() => router.push("/schools")}
          >
            🔍 Find School
          </Btn>
        </div>

        {/* Follow-ups */}
        <div className="mb-2 mt-6 flex items-baseline justify-between">
          <h3 className="text-base font-bold">Follow-ups</h3>
          <span className="text-xs text-muted">
            {allFollowUps.length} active
          </span>
        </div>

        {overdueFollowUps.length > 0 && (
          <button
            onClick={() => router.push("/follow-ups")}
            className="mb-2.5 flex w-full items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-left"
          >
            <span className="text-xl">⚠️</span>
            <div className="min-w-0 flex-1">
              <b className="block text-sm text-red-700">
                {overdueFollowUps.length} overdue follow-up
                {overdueFollowUps.length > 1 ? "s" : ""}
              </b>
              <span className="text-xs text-red-600">
                Needs your attention • Tap to view
              </span>
            </div>
            <span className="text-red-600">→</span>
          </button>
        )}

        <div className="grid grid-cols-3 gap-2">
          <FollowCount
            n={overdueFollowUps.length}
            label="Overdue"
            cls="border-red-200 bg-red-50 text-red-600"
          />
          <FollowCount
            n={todayFollowUps.length}
            label="Today"
            cls="border-orange-200 bg-orange-50 text-orange-600"
          />
          <FollowCount
            n={upcomingFollowUps.length}
            label="Upcoming"
            cls="border-blue-200 bg-blue-50 text-blue-600"
          />
        </div>

        {upcoming.length > 0 && (
          <div className="mt-3 rounded-2xl border border-line px-3">
            {upcoming.map((v, i) => (
              <div key={v.id} className={i === upcoming.length - 1 ? "[&>div]:border-b-0" : ""}>
                <Item onClick={() => router.push(`/schools/${v.s.id}`)}>
                  <Avatar />
                  <div className="min-w-0 flex-1">
                    <b className="block truncate text-sm">{v.s.name}</b>
                    <Sub>
                      {v.event} • {fmt(v.followUp)}
                    </Sub>
                  </div>
                  <Tag
                    t={
                      v.followUp < TODAY
                        ? "Overdue"
                        : v.followUp === TODAY
                          ? "Follow-up"
                          : "Interested"
                    }
                  />
                </Item>
              </div>
            ))}
          </div>
        )}

        <Btn
          variant="outline"
          className="mt-3 min-h-12"
          onClick={() => router.push("/follow-ups")}
        >
          View all follow-ups
        </Btn>

        {/* Recent visits */}
        <H3>Recent Visits</H3>

        {recentVisits.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line p-5 text-center text-sm text-muted">
            No visits recorded yet.
          </div>
        ) : (
          <div className="rounded-2xl border border-line px-3">
            {recentVisits.map((v, i) => (
              <div key={v.id} className={i === recentVisits.length - 1 ? "[&>div]:border-b-0" : ""}>
                <Item onClick={() => router.push(`/schools/${v.s.id}`)}>
                  <Avatar />
                  <div className="min-w-0 flex-1">
                    <b className="block truncate text-sm">{v.s.name}</b>
                    <Sub>
                      {fmt(v.date)} • {v.event}
                    </Sub>
                  </div>
                  <Tag t={v.lead} />
                </Item>
              </div>
            ))}
          </div>
        )}

        <Btn
          variant="outline"
          className="mt-3 min-h-12"
          onClick={() => router.push("/visits")}
        >
          View all visits
        </Btn>
      </Page>
    </>
  );
}
