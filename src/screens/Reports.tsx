'use client';

import { useStore } from '@/lib/store';
import { LEADS } from '@/lib/data';
import { Card, H3, inputCls, Page, Top } from '@/components/ui';
import { useState } from 'react';

const COLOR: Record<string, string> = {
  Successful: '#1fa05a',
  Interested: '#2f6bff',
  New: '#f08a1c',
  Lost: '#e5484d',
};

type Period = 'this_month' | 'last_month' | 'all_time' | string;

export default function Reports() {
  const { schools } = useStore();
  const [period, setPeriod] = useState<Period>('this_month');

  const now = new Date();

  const currentMonth = `${now.getFullYear()}-${String(
    now.getMonth() + 1
  ).padStart(2, '0')}`;

  const previousDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const lastMonth = `${previousDate.getFullYear()}-${String(
    previousDate.getMonth() + 1
  ).padStart(2, '0')}`;

  const months = Array.from({ length: 12 }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);

    return {
      value: `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, '0')}`,
      label: date.toLocaleDateString('en-IN', {
        month: 'long',
        year: 'numeric',
      }),
    };
  });

  const allVisits = schools.flatMap((school) =>
    school.visits.map((visit) => ({
      ...visit,
      school,
    }))
  );

  const filteredVisits = allVisits.filter((visit) => {
    if (period === 'all_time') return true;

    const month =
      period === 'this_month' ? currentMonth :
      period === 'last_month' ? lastMonth :
      period;

    return visit.date.startsWith(month);
  });

  // Lead outcome counts based on actual visits
  const count = (lead: string) =>
    filteredVisits.filter((visit) => visit.lead === lead).length;

  const order = [...LEADS].reverse();

  const totalLeads = LEADS.reduce(
    (sum, lead) => sum + count(lead),
    0
  );

  const totalVisits = filteredVisits.length;

  // Unique schools visited during selected period
  const visitedSchools = new Set(
    filteredVisits.map((visit) => visit.school.id)
  ).size;

  const successful = count('Successful');

  const conversion = Math.round(
    (successful / (totalVisits || 1)) * 100
  );

  let acc = 0;

  const stops = order
    .map((lead) => {
      const start = acc;
      acc += (count(lead) / (totalLeads || 1)) * 100;

      return `${COLOR[lead] ?? '#999'} ${start}% ${acc}%`;
    })
    .join(',');

  const rows: [string, string | number][] = [
    ['Total Visits', totalVisits],
    ['Schools Visited', visitedSchools],
    ['Successful Leads', successful],
    ['Interested Leads', count('Interested')],
    ['Visit Conversion', `${conversion}%`],
  ];

  const periodLabel =
    period === 'this_month'
      ? 'This Month'
      : period === 'last_month'
        ? 'Last Month'
        : period === 'all_time'
          ? 'All Time'
          : months.find((m) => m.value === period)?.label ?? period;

  return (
    <>
      <Top title="Reports" />

      <Page>
        {/* Date Filter */}
        <select
          className={inputCls}
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
        >
          <option value="this_month">This Month</option>
          <option value="last_month">Last Month</option>
          <option value="all_time">All Time</option>

          <optgroup label="Monthly Reports">
            {months.map((month) => (
              <option key={month.value} value={month.value}>
                {month.label}
              </option>
            ))}
          </optgroup>
        </select>

        {/* Lead Distribution */}
        <div className="my-4 flex items-center gap-4">
          <div
            className="grid h-32 w-32 shrink-0 place-items-center rounded-full"
            style={{
              background:
                totalLeads > 0
                  ? `conic-gradient(${stops})`
                  : '#e5e7eb',
            }}
          >
            <div className="grid h-[90px] w-[90px] place-items-center rounded-full bg-white text-center text-[11px] text-muted">
              <span>
                <b className="block text-2xl text-ink">
                  {totalLeads}
                </b>
                Total Leads
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1 text-[13px]">
            {order.map((lead) => (
              <div key={lead}>
                <span style={{ color: COLOR[lead] ?? '#999' }}>
                  ■
                </span>{' '}
                {lead} ({count(lead)})
              </div>
            ))}
          </div>
        </div>

        {/* Key Insights */}
        <H3>Key Insights — {periodLabel}</H3>

        <Card className="flex flex-col gap-3">
          {rows.map(([key, value]) => (
            <div key={key} className="flex">
              <span className="flex-1">{key}</span>
              <b>{value}</b>
            </div>
          ))}
        </Card>
      </Page>
    </>
  );
}