'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { LEADS } from '@/lib/data';
import { Card, H3, inputCls, Page, Top } from '@/components/ui';

const COLOR: Record<string, string> = {
  Successful: '#1fa05a',
  Interested: '#2f6bff',
  New: '#f08a1c',
  Lost: '#e5484d',
};

type Period = 'this_month' | 'last_month' | 'all_time' | string;

export default function Reports() {
  const { schools } = useStore();
  const router = useRouter();
  const [period, setPeriod] = useState<Period>('this_month');

  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const previousDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonth = `${previousDate.getFullYear()}-${String(previousDate.getMonth() + 1).padStart(2, '0')}`;

  const months = Array.from({ length: 12 }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    return {
      value: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
      label: date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
    };
  });

  const filteredVisits = useMemo(() => {
    const month = period === 'this_month' ? currentMonth : period === 'last_month' ? lastMonth : period;
    return schools.flatMap((school) =>
      school.visits
        .filter((visit) => period === 'all_time' || visit.date.startsWith(month))
        .map((visit) => ({ ...visit, school }))
    );
  }, [schools, period, currentMonth, lastMonth]);

  // A school is counted once in the lead distribution, using its latest
  // visit outcome inside the selected reporting period.
  const latestVisitBySchool = new Map<string, (typeof filteredVisits)[number]>();
  for (const visit of filteredVisits) {
    const previous = latestVisitBySchool.get(visit.school.id);
    if (!previous || visit.date > previous.date) {
      latestVisitBySchool.set(visit.school.id, visit);
    }
  }
  const schoolLeadRecords = Array.from(latestVisitBySchool.values());

  const visitCount = (lead: string) => filteredVisits.filter((visit) => visit.lead === lead).length;
  const schoolCount = (lead: string) => schoolLeadRecords.filter((visit) => visit.lead === lead).length;

  const order = [...LEADS].reverse();
  const totalVisits = filteredVisits.length;
  const schoolsVisited = schoolLeadRecords.length;
  const successfulVisits = visitCount('Successful');
  const interestedVisits = visitCount('Interested');
  const successfulSchools = schoolCount('Successful');
  const interestedSchools = schoolCount('Interested');
  const visitConversion = totalVisits ? Math.round((successfulVisits / totalVisits) * 100) : 0;

  const totalSchoolLeads = schoolLeadRecords.length;
  let accumulated = 0;
  const stops = order.map((lead) => {
    const start = accumulated;
    accumulated += (schoolCount(lead) / (totalSchoolLeads || 1)) * 100;
    return `${COLOR[lead] ?? '#999'} ${start}% ${accumulated}%`;
  }).join(',');

  const periodLabel =
    period === 'this_month' ? 'This Month' :
    period === 'last_month' ? 'Last Month' :
    period === 'all_time' ? 'All Time' :
    months.find((month) => month.value === period)?.label ?? period;

  const schoolRows: [string, number][] = [
    ['Successful schools', successfulSchools],
    ['Interested schools', interestedSchools],
    ['New schools', schoolCount('New')],
    ['Lost schools', schoolCount('Lost')],
  ];

  const visitRows: [string, number | string][] = [
    ['Total visits', totalVisits],
    ['Successful visits', successfulVisits],
    ['Interested visits', interestedVisits],
    ['Visit conversion', `${visitConversion}%`],
  ];

  return (
    <>
      <Top title="Reports" back={() => router.back()} />
      <Page>
        <select className={inputCls} value={period} onChange={(event) => setPeriod(event.target.value)}>
          <option value="this_month">This Month</option>
          <option value="last_month">Last Month</option>
          <option value="all_time">All Time</option>
          <optgroup label="Monthly Reports">
            {months.map((month) => <option key={month.value} value={month.value}>{month.label}</option>)}
          </optgroup>
        </select>

        <H3 className="mt-5">School Lead Distribution — {periodLabel}</H3>
        <div className="my-4 flex flex-wrap items-center gap-4">
          <div
            className="grid h-36 w-36 shrink-0 place-items-center rounded-full"
            style={{ background: totalSchoolLeads ? `conic-gradient(${stops})` : '#e5e7eb' }}
            aria-label={`Lead distribution across ${totalSchoolLeads} schools`}
          >
            <div className="grid h-[100px] w-[100px] place-items-center rounded-full bg-white text-center text-xs text-muted">
              <span><b className="block text-3xl text-ink">{totalSchoolLeads}</b>Schools</span>
            </div>
          </div>
          <div className="flex min-w-[130px] flex-col gap-2 text-sm">
            {order.map((lead) => (
              <div key={lead} className="flex items-center gap-2">
                <span className="inline-block h-3 w-3 rounded-sm" style={{ backgroundColor: COLOR[lead] ?? '#999' }} />
                <span>{lead} ({schoolCount(lead)})</span>
              </div>
            ))}
          </div>
        </div>
        <p className="mb-4 text-xs text-muted">Each school is counted once, using its latest visit outcome within this period.</p>

        <H3>School Insights — {periodLabel}</H3>
        <Card className="mb-4 flex flex-col gap-3">
          <div className="flex justify-between gap-3"><span>Schools visited</span><b>{schoolsVisited}</b></div>
          {schoolRows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-3"><span>{label}</span><b>{value}</b></div>
          ))}
        </Card>

        <H3>Visit Performance — {periodLabel}</H3>
        <Card className="flex flex-col gap-3">
          {visitRows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-3"><span>{label}</span><b>{value}</b></div>
          ))}
          <p className="border-t border-line pt-3 text-xs text-muted">
            Visit conversion = successful visits ÷ total visits. Repeat visits are included in visit metrics, but each school is counted once in school insights.
          </p>
        </Card>
      </Page>
    </>
  );
}