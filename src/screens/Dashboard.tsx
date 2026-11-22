"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { fmt, tagOf, TODAY } from "@/lib/utils";
import { Avatar, Btn, H3, Item, Page, Sub, Tag, Top } from "@/components/ui";
import { logoutAction } from "@/actions/auth";

const Stat = ({ n, label }: { n: number; label: string }) => (
  <div className="rounded-2xl border border-line p-3 text-xs text-muted">
    <b className="block text-[22px] text-ink">{n}</b>
    {label}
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

  return (
    <>
      <Top
        title={`${getGreeting()}${userName ? `, ${userName}` : ""} 👋`}
        right={
          <button
            onClick={async () => {
              await logoutAction();
              router.replace("/login");
              router.refresh();
            }}
            aria-label="Logout"
            title="Logout"
            className="grid h-9 w-9 place-items-center rounded-full border border-line bg-white text-muted hover:bg-gray-100"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <path d="M16 17l5-5-5-5" />
              <path d="M21 12H9" />
            </svg>
          </button>
        }
      />

      <Page>

        <p className="mb-3 text-[13px] text-muted">
          Here&apos;s your school summary
        </p>

        <div className="grid grid-cols-2 gap-2.5">
          <Stat n={schools.length} label="Total Schools" />
          <Stat n={visitedCount} label="Visited" />
          <Stat n={notVisitedCount} label="Not Visited" />
          <Stat n={successfulCount} label="Successful" />
        </div>

        <div className="mt-3 rounded-2xl border border-line p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-semibold">Visit Coverage</span>
            <span className="text-sm font-bold text-brand">
              {visitProgress}%
            </span>
          </div>

          <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-brand transition-all duration-500"
              style={{ width: `${visitProgress}%` }}
            />
          </div>

          <p className="mt-2 text-xs text-muted">
            {visitedCount} of {schools.length} schools visited
          </p>
        </div>

        <div className="mt-3">
          <Stat n={allFollowUps.length} label="Active Follow-ups" />
        </div>

        <H3>Quick Actions</H3>

        <div className="grid grid-cols-2 gap-2.5">
          <Btn onClick={() => router.push("/visits/new")}>+ Add Visit</Btn>

          <Btn variant="ghost" onClick={() => router.push("/schools")}>
            🔍 Find School
          </Btn>
        </div>

        <H3>Follow-up Overview</H3>

        {overdueFollowUps.length > 0 && (
          <button
            onClick={() => router.push("/follow-ups")}
            className="mb-3 flex w-full items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-left"
          >
            <span className="text-xl">⚠️</span>

            <div className="flex-1">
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
          <div className="rounded-xl border border-red-200 bg-red-50 p-3">
            <b className="block text-xl text-red-600">
              {overdueFollowUps.length}
            </b>
            <span className="text-xs text-red-600">Overdue</span>
          </div>

          <div className="rounded-xl border border-orange-200 bg-orange-50 p-3">
            <b className="block text-xl text-orange-600">
              {todayFollowUps.length}
            </b>
            <span className="text-xs text-orange-600">Today</span>
          </div>

          <div className="rounded-xl border border-blue-200 bg-blue-50 p-3">
            <b className="block text-xl text-blue-600">
              {upcomingFollowUps.length}
            </b>
            <span className="text-xs text-blue-600">Upcoming</span>
          </div>
        </div>

        {[...overdueFollowUps, ...todayFollowUps, ...upcomingFollowUps]
          .slice(0, 5)
          .map((v) => (
            <Item
              key={v.id}
              onClick={() => router.push(`/schools/${v.s.id}`)}
            >
              <Avatar />

              <div className="flex-1 min-w-0">
                <b className="block truncate">{v.s.name}</b>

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
          ))}

        <Btn
          variant="outline"
          className="mt-3.5"
          onClick={() => router.push("/follow-ups")}
        >
          View all follow-ups
        </Btn>

        <H3>Recent Visits</H3>

        {recentVisits.length === 0 ? (
          <div className="rounded-xl border border-line p-4 text-center text-sm text-muted">
            No visits recorded yet.
          </div>
        ) : (
          recentVisits.map((v) => (
            <Item
              key={v.id}
              onClick={() => router.push(`/schools/${v.s.id}`)}
            >
              <Avatar />

              <div className="min-w-0 flex-1">
                <b className="block truncate">{v.s.name}</b>

                <Sub>
                  {fmt(v.date)} • {v.event}
                </Sub>
              </div>

              <Tag t={v.lead} />
            </Item>
          ))
        )}

        <Btn
          variant="outline"
          className="mt-3.5"
          onClick={() => router.push("/visits")}
        >
          View all visits
        </Btn>
      </Page>
    </>
  );
}