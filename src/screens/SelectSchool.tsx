
"use client";

import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { useState } from "react";
import {
  Avatar,
  Btn,
  Chip,
  Item,
  inputCls,
  Page,
  Sub,
  Tag,
  Top,
} from "@/components/ui";

const QUICK_FILTERS = [
  "All",
  "Visited",
  "Not Visited",
  "New",
  "Interested",
  "Follow-up",
  "Not Interested",
  "Converted",
];

function statusLabel(status: string) {
  const statuses: Record<string, string> = {
    not_visited: "Not Visited",
    new: "New",
    interested: "Interested",
    follow_up: "Follow-up",
    not_interested: "Not Interested",
    converted: "Converted",
  };

  return statuses[status] ?? status;
}

export default function SelectSchool({
  mode = "browse",
}: {
  mode?: "browse" | "pick";
}) {
  const { schools, filters } = useStore();
  const router = useRouter();
  const back = () => router.back();

  const [q, setQ] = useState("");
  const [chip, setChip] = useState("All");
  const [sel, setSel] = useState<string | null>(null);

  const isTab = mode === "browse";

  const list = schools.filter((s) => {
    const matchesSearch = [s.name, s.town, s.district].some(
      (value) => value.toLowerCase().includes(q.toLowerCase()),
    );

    const matchesVisit =
      chip === "Visited"
        ? s.visits.length > 0
        : chip === "Not Visited"
          ? s.visits.length === 0
          : true;

    const statusMap: Record<string, string> = {
      New: "new",
      Interested: "interested",
      "Follow-up": "follow_up",
      "Not Interested": "not_interested",
      Converted: "converted",
    };

    const matchesStatus =
      statusMap[chip] ? s.status === statusMap[chip] : true;

    return (
      matchesSearch &&
      matchesVisit &&
      matchesStatus &&
      (filters.town === "All" || s.town === filters.town) &&
      (!filters.types.length || filters.types.includes(s.type)) &&
      (!filters.status.length ||
        filters.status.includes(s.status) ||
        filters.status.includes(statusLabel(s.status)))
    );
  });

  return (
    <>
      <Top
        title={mode === "pick" ? "Select School" : "Schools"}
        back={isTab ? null : back}
        right={
          <button
            aria-label="Filters"
            onClick={() => router.push("/filters")}
          >
            ⚙
          </button>
        }
      />

      <Page>
        {isTab && (
          <Btn
            className="mb-3 w-full"
            onClick={() => router.push("/schools/new")}
          >
            + Add School
          </Btn>
        )}

        <div className="mb-4">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2">
              🔍
            </span>

            <input
              type="text"
              placeholder="Search school, town, contact, follow-up..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="w-full rounded-xl border border-border bg-card py-3 pl-10 pr-10 text-sm outline-none focus:border-brand"
            />

            {q && (
              <button
                onClick={() => setQ('')}
                className="absolute right-3 top-1/2 -translate-y-1/2"
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>
        </div>

        <div className="my-3 flex flex-wrap gap-2">
          {QUICK_FILTERS.map((c) => (
            <Chip
              key={c}
              on={chip === c}
              onClick={() => setChip(c)}
            >
              {c}
            </Chip>
          ))}
        </div>

        {list.length > 0 ? (
          list.map((s) => (
            <Item
              key={s.id}
              onClick={() =>
                mode === "pick"
                  ? setSel(s.id)
                  : router.push(`/schools/${s.id}`)
              }
            >
              <Avatar />

              <div className="flex-1">
                <b>{s.name}</b>
                <Sub>
                  {s.town}, {s.district}
                </Sub>
              </div>

              {/* Display actual school status */}
              <Tag t={statusLabel(s.status)} />

              {mode === "pick" && (
                <span>{sel === s.id ? "🟣" : "⚪"}</span>
              )}
            </Item>
          ))
        ) : (
          <div className="my-8 rounded-2xl border border-dashed p-6 text-center">
            <div className="mb-3 text-4xl">🏫</div>

            <h3 className="font-semibold">
              {schools.length === 0
                ? "No schools added yet"
                : "No schools found"}
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              {schools.length === 0
                ? "Start building your school directory by adding your first school."
                : "Try changing your search or filters."}
            </p>

            {isTab && (
              <Btn
                className="mt-4"
                onClick={() => router.push("/schools/new")}
              >
                + Add School
              </Btn>
            )}
          </div>
        )}

        {mode === "pick" && (
          <Btn
            className="mt-4"
            disabled={sel === null}
            onClick={() =>
              router.push(`/schools/${sel}/visits/new`)
            }
          >
            Continue →
          </Btn>
        )}
      </Page>
    </>
  );
}
