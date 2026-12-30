'use client';

import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { useRef, useState } from 'react';
import { EVENTS, LEADS } from '@/lib/data';
import type { School } from '@/lib/types';
import { TODAY } from '@/lib/utils';
import { NotFound, Avatar, Btn, Card, Chip, Field, Inp, Page, Sel, Sub, TextArea, Top, Spinner } from '@/components/ui';

function Form({ s }: { s: School }) {
  const { addVisit } = useStore();
  const router = useRouter();
  const back = () => router.back();
  const [saving, setSaving] = useState(false);
  const submittedRef = useRef(false);
  const [f, setF] = useState({ date: TODAY, person: s.person, event: EVENTS[0], notes: '', lead: 'Interested', followUp: '', followUpCompleted: false });
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });
  async function handleSave() {
    if (submittedRef.current || saving || !f.person.trim()) return;
    submittedRef.current = true;
    setSaving(true);
    try {
      await addVisit(s.id, f);
      router.push('/visits');
    } catch (error) {
      console.error('Failed to save visit:', error);
      alert('Unable to save visit. Please try again.');
      submittedRef.current = false;
    } finally {
      setSaving(false);
    }
  }
  return (
    <>
      <Top title="Add Visit" back={back} />
      <Page>
        <Card className="flex items-center gap-3"><Avatar /><div><b>{s.name}</b><Sub>{s.town}, {s.district}</Sub></div></Card>
        <Field l="Visit Date" req><Inp type="date" v={f.date} set={set('date')} /></Field>
        <Field l="Person Met" req><Inp v={f.person} set={set('person')} /></Field>
        <Field l="Event / Discussion" req><Sel v={f.event} set={set('event')} opts={EVENTS} /></Field>
        <Field l="Notes"><TextArea v={f.notes} set={set('notes')} /></Field>
        <Field l="Lead Status" req>
          <div className="flex flex-wrap gap-2">{LEADS.map((l) => <Chip key={l} on={f.lead === l} onClick={() => set('lead')(l)}>{l}</Chip>)}</div>
        </Field>
        <Field l="Next Follow-up Date"><Inp type="date" v={f.followUp} set={set('followUp')} /></Field>
        <div className="mt-[18px] grid grid-cols-2 gap-2.5">
          <Btn variant="ghost" onClick={back} disabled={saving}>Cancel</Btn>
          <Btn onClick={handleSave} disabled={saving || !f.person.trim()}>{saving ? <><Spinner className="mr-2 align-middle" />Saving...</> : 'Save Visit'}</Btn>
        </div>
      </Page>
    </>
  );
}

export default function AddVisit({ id }: { id: string }) {
  const { getSchool } = useStore();
  const s = getSchool(id);
  return s ? <Form s={s} /> : <NotFound />;
}
