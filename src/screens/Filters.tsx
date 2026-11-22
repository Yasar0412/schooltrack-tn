
"use client";

import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { useState } from "react";
import { TN_DISTRICTS } from "@/lib/districts";
import { LEADS, TYPES } from "@/lib/data";
import type { Filters } from "@/lib/types";
import { Btn, Field, H3, Page, Sel, Top } from "@/components/ui";

const EMPTY: Filters = {
  district: "Krishnagiri",
  town: "All",
  types: [],
  status: [],
};

function CheckList({
  opts,
  selected,
  onToggle,
}: {
  opts: string[];
  selected: string[];
  onToggle: (v: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      {opts.map((o) => (
        <label key={o} className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={selected.includes(o)}
            onChange={() => onToggle(o)}
          />{" "}
          {o}
        </label>
      ))}
    </div>
  );
}

export default function FiltersScreen() {
  const { filters, setFilters, schools } = useStore();
  const router = useRouter();
  const back = () => router.back();

  const [f, setF] = useState<Filters>(filters);

  // Towns dynamically loaded from existing schools
  const towns = [
    "All",
    ...Array.from(
      new Map(
        schools
          .filter(
            (school) =>
              school.district === f.district &&
              school.town.trim() !== ""
          )
          .map((school) => [
            school.town.trim().toLowerCase(),
            school.town.trim(),
          ])
      ).values()
    ).sort((a, b) => a.localeCompare(b)),
  ];

  const toggle = (k: "types" | "status") => (v: string) =>
    setF({
      ...f,
      [k]: f[k].includes(v)
        ? f[k].filter((x) => x !== v)
        : [...f[k], v],
    });

  return (
    <>
      <Top title="Filters" back={back} />

      <Page>
        <Field l="District">
          <Sel
            v={f.district}
            set={(v) =>
              setF({
                ...f,
                district: v,
                town: "All",
              })
            }
            opts={[...TN_DISTRICTS]}
          />
        </Field>

        <Field l="Town / City">
          <Sel
            v={towns.includes(f.town) ? f.town : "All"}
            set={(v) => setF({ ...f, town: v })}
            opts={towns}
          />
        </Field>

        <H3>School Type</H3>

        <CheckList
          opts={TYPES}
          selected={f.types}
          onToggle={toggle("types")}
        />

        <H3>Visit Status</H3>

        <CheckList
          opts={["Not Visited", ...LEADS]}
          selected={f.status}
          onToggle={toggle("status")}
        />

        <div className="mt-[18px] grid grid-cols-2 gap-2.5">
          <Btn
            variant="ghost"
            onClick={() => setF(EMPTY)}
          >
            Clear
          </Btn>

          <Btn
            onClick={() => {
              setFilters(f);
              back();
            }}
          >
            Apply
          </Btn>
        </div>
      </Page>
    </>
  );
}
