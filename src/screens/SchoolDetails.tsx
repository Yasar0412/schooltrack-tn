
"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { School } from "@/lib/types";
import { fmt, tagOf, tel } from "@/lib/utils";
import {
  NotFound,
  Btn,
  btnCls,
  Card,
  H3,
  Item,
  Page,
  Sub,
  Tabs,
  Tag,
  Top,
  Inp,
  Field,
  TextArea,
  Spinner,
} from "@/components/ui";
import { useStore } from "@/lib/store";
import { deleteSchool } from "@/actions/schools";

const STATUS_OPTIONS = [
  { value: "new", l: "New" },
  { value: "not_visited", l: "Not Visited" },
  { value: "interested", l: "Interested" },
  { value: "follow_up", l: "Follow-up" },
  { value: "not_interested", l: "Not Interested" },
  { value: "converted", l: "Converted" },
] as const;

function statusl(status: string) {
  return (
    STATUS_OPTIONS.find((option) => option.value === status)?.l ??
    status
  );
}

function Details({ s }: { s: School }) {
  const router = useRouter();
  const { updateSchool, refreshSchools } = useStore();
  const [isAdmin, setIsAdmin] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/session", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => {
        if (!cancelled) setIsAdmin(data.authenticated && data.user?.role === "admin");
      })
      .catch(() => {
        if (!cancelled) setIsAdmin(false);
      });
    return () => { cancelled = true; };
  }, []);

  async function handleDeleteSchool() {
    const confirmed = window.confirm(
      'Are you sure you want to delete "' + s.name +
      '"? Its related visits, leads, and follow-ups will also be deleted. This cannot be undone.'
    );
    if (!confirmed) return;

    try {
      setDeleting(true);
      await deleteSchool(s.id);
      await refreshSchools();
      router.replace("/schools");
    } catch (error) {
      console.error("Failed to delete school:", error);
      alert("Could not delete this school. Please check your access and try again.");
    } finally {
      setDeleting(false);
    }
  }

  const back = () => router.back();

  const tabs = ["Overview", `Visits (${s.visits.length})`, "Notes"];
  const [t, setT] = useState(tabs[0]);

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: s.name,
    district: s.district,
    town: s.town,
    type: s.type,
    person: s.person,
    phone: s.phone,
    alt: s.alt,
    address: s.address,
    status: s.status,
  });

  function startEditing() {
    setForm({
      name: s.name,
      district: s.district,
      town: s.town,
      type: s.type,
      person: s.person,
      phone: s.phone,
      alt: s.alt,
      address: s.address,
      status: s.status,
    });

    setEditing(true);
  }

  function cancelEditing() {
    setEditing(false);
  }

  function change(
    field: keyof typeof form,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function saveSchool() {
    if (!form.name.trim()) {
      alert("School name is required");
      return;
    }

    if (!form.town.trim()) {
      alert("Town is required");
      return;
    }

    try {
      setSaving(true);

      await updateSchool(s.id, {
        name: form.name.trim(),
        district: form.district,
        town: form.town.trim(),
        type: form.type,
        person: form.person.trim(),
        phone: form.phone.trim(),
        alt: form.alt.trim(),
        address: form.address.trim(),
        status: form.status as School["status"],
      });

      setEditing(false);
    } catch (error) {
      console.error(error);
      alert("Failed to update school. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Top title="School Details" back={back} />

      <Page>
        <div className="grid h-28 place-items-center rounded-2xl bg-gradient-to-br from-green-300 to-sky-400 text-5xl">
          🏫
        </div>

        <h3 className="mb-1 mt-4 text-lg font-bold">
          {s.name}
        </h3>

        <div className="flex flex-wrap gap-2">
          <Tag t={s.type} />
          <Tag t={tagOf(s)} />

          <span className="inline-flex items-center rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-800">
            {statusl(s.status)}
          </span>
        </div>

        <p className="my-3 text-[13px] text-muted">
          📍 {s.town}, Tamil Nadu
          <br />
          📞 {s.phone}
        </p>

        <div className="grid grid-cols-2 gap-2.5">
          <a
            className={btnCls("primary")}
            href={tel(s.phone)}
          >
            Call
          </a>

          <a
            className={btnCls("outline")}
            target="_blank"
            rel="noreferrer"
            href={`https://maps.google.com/?q=${encodeURIComponent(
              `${s.name} ${s.town}`
            )}`}
          >
            Maps
          </a>
        </div>

        {/* Edit School */}
        {!editing && (
          <Btn
            variant="outline"
            className="mt-3"
            onClick={startEditing}
          >
            ✏️ Edit School Details
          </Btn>
        )}

        {/* Edit Form */}
        {editing && (
          <Card className="mt-4">
            <H3>Edit School</H3>

            <div className="flex flex-col gap-3">
              <Field l="School Name">
                <Inp v={form.name} set={(value: string) => change("name", value)} />
              </Field>

              <Field l="District">
                <Inp v={form.district} set={(value: string) => change("district", value)} />
              </Field>

              <Field l="Town">
                <Inp v={form.town} set={(value: string) => change("town", value)} />
              </Field>

              <Field l="School Type">
                <Inp v={form.type} set={(value: string) => change("type", value)} />
              </Field>

              <Field l="Contact Person">
                <Inp v={form.person} set={(value: string) => change("person", value)} />
              </Field>

              <Field l="Phone">
                <Inp v={form.phone} set={(value: string) => change("phone", value)} />
              </Field>

              <Field l="Alternate Phone">
                <Inp v={form.alt} set={(value: string) => change("alt", value)} />
              </Field>

              <Field l="Address">
                <TextArea v={form.address} set={(value: string) => change("address", value)} />
              </Field>

              <div className="grid grid-cols-2 gap-2">
                <Btn
                  variant="outline"
                  onClick={cancelEditing}
                  disabled={saving}
                >
                  Cancel
                </Btn>

                <Btn
                  onClick={saveSchool}
                  disabled={saving}
                >
                  {saving ? <><Spinner className="mr-2 align-middle" />Saving...</> : "Save Changes"}
                </Btn>
              </div>
            </div>
          </Card>
        )}

        <Tabs
          items={tabs}
          value={t}
          onChange={setT}
        />

        {/* Overview */}
        {t === "Overview" && (
          <div className="flex flex-col gap-3">
            <div>
              <Sub>Current Status</Sub>
              <b>{statusl(s.status)}</b>
            </div>

            <div>
              <Sub>Contact Person</Sub>
              <b>{s.person || "Not provided"}</b>
            </div>

            <div>
              <Sub>Address</Sub>
              <b>{s.address || "Not provided"}</b>
            </div>

            <div>
              <Sub>School Type</Sub>
              <b>{s.type}</b>
            </div>

            <div>
              <Sub>District</Sub>
              <b>{s.district}</b>
            </div>

            <div>
              <Sub>Alternate Phone</Sub>
              <b>{s.alt || "Not provided"}</b>
            </div>
          </div>
        )}

        {/* Visits */}
        {t.startsWith("Visits") && (
          <>
            <Btn
              variant="outline"
              className="!inline-block !w-auto !px-3 !py-2"
              onClick={() =>
                router.push(`/schools/${s.id}/visits`)
              }
            >
              Full visit history
            </Btn>

            {s.visits.map((v) => (
              <Item key={v.id}>
                <div className="flex-1">
                  <b>{v.event}</b>
                  <Sub>{fmt(v.date)}</Sub>
                </div>

                <Tag t={v.lead} />
              </Item>
            ))}
          </>
        )}

        {/* Notes */}
        {t === "Notes" &&
          s.visits
            .filter((v) => v.notes)
            .map((v) => (
              <Card key={v.id} className="mb-2">
                <Sub>{fmt(v.date)}</Sub>
                {v.notes}
              </Card>
            ))}

        {/* Actions */}
        <H3>Actions</H3>

        <Btn
          onClick={() =>
            router.push(`/schools/${s.id}/visits/new`)
          }
        >
          + Add Visit
        </Btn>

        {isAdmin && (
          <Btn
            variant="danger"
            className="mt-3"
            disabled={deleting}
            onClick={handleDeleteSchool}
          >
            {deleting ? <><Spinner className="mr-2 align-middle" />Deleting...</> : "🗑 Delete School"}
          </Btn>
        )}
      </Page>
    </>
  );
}

export default function SchoolDetails({
  id,
}: {
  id: string;
}) {
  const { getSchool } = useStore();

  const s = getSchool(id);

  return s ? <Details s={s} /> : <NotFound />;
}
