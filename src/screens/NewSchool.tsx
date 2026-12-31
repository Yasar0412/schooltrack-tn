
"use client";

import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { TN_DISTRICTS } from "@/lib/districts";
import { useRef, useState } from "react";
import { EVENTS, TYPES } from "@/lib/data";
import { TODAY } from "@/lib/utils";
import {
  Btn,
  cx,
  Field,
  H3,
  Inp,
  Page,
  Sel,
  TextArea,
  Spinner,
  Top,
} from "@/components/ui";

const normalize = (value: string) =>
  value.trim().replace(/\s+/g, " ").toLowerCase();

const LEAD_OPTIONS = [
  "New",
  "Interested",
  "Follow-up",
  "Not Interested",
  "Converted",
];

export default function NewSchool() {
  const { addSchool, addSchoolWithoutVisit, schools } = useStore();
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [allowDuplicate, setAllowDuplicate] = useState(false);
  const [saving, setSaving] = useState(false);
  const submittedRef = useRef(false);
  const [saveError, setSaveError] = useState("");

  const [f, setF] = useState({
    name: "",
    type: "Matriculation",
    district: "Krishnagiri",
    town: "",
    address: "",
    person: "",
    phone: "",
    alt: "",
    date: TODAY,
    event: EVENTS[1],
    lead: "New",
    followUp: "",
    followUpCompleted: false,
    notes: "",
  });

  const set = (k: keyof typeof f) => (v: string) => {
    setF((prev) => ({ ...prev, [k]: v }));
    setSaveError("");

    if (k === "name" || k === "district" || k === "town") {
      setAllowDuplicate(false);
    }
  };

  const duplicate = schools.find(
    (school) =>
      normalize(school.name) === normalize(f.name) &&
      normalize(school.town) === normalize(f.town) &&
      normalize(school.district) === normalize(f.district)
  );

  const isDuplicate = Boolean(duplicate) && !allowDuplicate;

  const schoolData = {
    name: f.name.trim(),
    type: f.type,
    district: f.district,
    town: f.town.trim(),
    address: f.address.trim(),
    person: f.person.trim(),
    phone: f.phone.trim(),
    alt: f.alt.trim(),
    status: "not_visited" as const,
  };

  // Save school without a visit
  const saveWithoutVisit = async () => {
    if (submittedRef.current || saving || isDuplicate || !f.person.trim()) return;
    submittedRef.current = true;

    setSaving(true);
    setSaveError("");

    try {
      await addSchoolWithoutVisit(schoolData, allowDuplicate);
      router.push("/schools");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong while saving.";

      if (message.includes("DUPLICATE_SCHOOL:")) {
        setSaveError(
          message.replace("DUPLICATE_SCHOOL:", "").trim() ||
            "A matching school already exists."
        );
        setAllowDuplicate(false);
      } else {
        setSaveError(message);
      }
      submittedRef.current = false;
    } finally {
      setSaving(false);
    }
  };

  // Save school with its first visit
  const saveWithVisit = async () => {
    if (submittedRef.current || saving || isDuplicate || !f.person.trim()) return;
    submittedRef.current = true;

    setSaving(true);
    setSaveError("");

    try {
      await addSchool(
        schoolData,
        {
          date: f.date,
          event: f.event,
          person: f.person,
          lead: f.lead,
          followUp: f.followUp,
          followUpCompleted: f.followUpCompleted,
          notes: f.notes,
        },
        allowDuplicate
      );

      router.push("/schools");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong while saving.";

      if (message.includes("DUPLICATE_SCHOOL:")) {
        setSaveError(
          message.replace("DUPLICATE_SCHOOL:", "").trim() ||
            "A matching school already exists."
        );
        setAllowDuplicate(false);
      } else {
        setSaveError(message);
      }
      submittedRef.current = false;
    } finally {
      setSaving(false);
    }
  };

  const back = () => {
    if (step === 1) {
      router.back();
    } else {
      setStep(step - 1);
    }
  };

  return (
    <>
      <Top title="Add New School" back={back} />

      <Page>
        {/* Progress */}
        <div className="mb-4 flex items-center gap-2 text-xs font-bold">
          <span className={cx(step >= 1 ? "text-brand" : "text-muted")}>
            ① School
          </span>

          <span className="flex-1 border-t border-line" />

          <span className={cx(step >= 2 ? "text-brand" : "text-muted")}>
            ② Contact
          </span>

          <span className="flex-1 border-t border-line" />

          <span className={cx(step >= 3 ? "text-brand" : "text-muted")}>
            ③ Visit
          </span>
        </div>

        {/* STEP 1: SCHOOL INFORMATION */}
        {step === 1 && (
          <>
            <H3>School Information</H3>

            <Field l="School Name" req>
              <Inp v={f.name} set={set("name")} />
            </Field>

            <Field l="School Type" req>
              <Sel v={f.type} set={set("type")} opts={TYPES} />
            </Field>

            <Field l="District" req>
              <Sel
                v={f.district}
                set={set("district")}
                opts={[...TN_DISTRICTS]}
              />
            </Field>

            <Field l="Town / City" req>
              <Inp v={f.town} set={set("town")} />
            </Field>

            <Field l="Address">
              <TextArea rows={2} v={f.address} set={set("address")} />
            </Field>

            {/* Duplicate warning */}
            {duplicate && (
              <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                <p className="font-semibold">
                  Possible duplicate school found
                </p>

                <p className="mt-1">
                  <strong>{duplicate.name}</strong> — {duplicate.town},{" "}
                  {duplicate.district}
                </p>

                <div className="mt-3 flex flex-col gap-2">
                  <Btn
                    variant="ghost"
                    onClick={() => router.push(`/schools/${duplicate.id}`)}
                  >
                    View Existing School
                  </Btn>

                  {!allowDuplicate && (
                    <Btn
                      variant="ghost"
                      onClick={() => {
                        setAllowDuplicate(true);
                        setSaveError("");
                      }}
                    >
                      Add Anyway — This Is a Different School
                    </Btn>
                  )}

                  {allowDuplicate && (
                    <p className="text-xs font-medium text-amber-800">
                      Duplicate warning bypassed. You can continue.
                    </p>
                  )}
                </div>
              </div>
            )}

            {saveError && (
              <div className="mt-3 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-800">
                {saveError}
              </div>
            )}

            <Btn
              className="mt-[18px]"
              disabled={!f.name.trim() || !f.town.trim() || isDuplicate}
              onClick={() => setStep(2)}
            >
              Next →
            </Btn>
          </>
        )}

        {/* STEP 2: CONTACT INFORMATION */}
        {step === 2 && (
          <>
            <H3>Contact Details</H3>

            <p className="mb-3 text-sm text-muted">
              A contact person is required before the school can be saved. You can
              record the visit later if needed.
            </p>

            <Field l="Contact Person" req>
              <Inp v={f.person} set={set("person")} />
            </Field>

            <Field l="Contact Number">
              <Inp v={f.phone} set={set("phone")} />
            </Field>

            <Field l="Alternate Number">
              <Inp v={f.alt} set={set("alt")} />
            </Field>

            {saveError && (
              <div className="mt-3 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-800">
                {saveError}
              </div>
            )}

            <div className="mt-5 flex flex-col gap-3">
              {/* Save without visiting */}
              <Btn
                onClick={saveWithoutVisit}
                disabled={saving || isDuplicate || !f.person.trim()}
              >
                {saving ? <><Spinner className="mr-2 align-middle" />Saving...</> : "Save Without Visit"}
              </Btn>

              <Btn
                variant="ghost"
                onClick={() => setStep(1)}
                disabled={saving}
              >
                ← Back
              </Btn>

              {/* Continue to first visit */}
              <button
                type="button"
                disabled={saving || isDuplicate}
                onClick={() => {
                  setSaveError("");
                  setStep(3);
                }}
                className="w-full rounded-xl border border-line px-4 py-3 text-sm font-semibold transition hover:bg-surface disabled:opacity-50"
              >
                Record First Visit →
              </button>
            </div>
          </>
        )}

        {/* STEP 3: FIRST VISIT */}
        {step === 3 && (
          <>
            <H3>First Visit Details</H3>

            <Field l="Visit Date" req>
              <Inp type="date" v={f.date} set={set("date")} />
            </Field>

            <Field l="Event / Discussion" req>
              <Sel v={f.event} set={set("event")} opts={EVENTS} />
            </Field>

            <Field l="Visit Outcome" req>
              <Sel v={f.lead} set={set("lead")} opts={LEAD_OPTIONS} />
            </Field>

            {f.lead === "Follow-up" && (
              <Field l="Follow-up Date">
                <Inp
                  type="date"
                  v={f.followUp}
                  set={set("followUp")}
                />
              </Field>
            )}

            <Field l="Notes">
              <TextArea
                rows={3}
                v={f.notes}
                set={set("notes")}
              />
            </Field>

            {saveError && (
              <div className="mt-3 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-800">
                {saveError}
              </div>
            )}

            <div className="mt-[18px] grid grid-cols-2 gap-2.5">
              <Btn
                variant="ghost"
                onClick={() => setStep(2)}
                disabled={saving}
              >
                Back
              </Btn>

              <Btn onClick={saveWithVisit} disabled={saving || isDuplicate || !f.person.trim()}>
                {saving ? <><Spinner className="mr-2 align-middle" />Saving...</> : "Save School & Visit"}
              </Btn>
            </div>
          </>
        )}
      </Page>
    </>
  );
}
