"use client";

import { api } from "@/lib/api";
import { daysInMonth, isoWeekday, parseKey, toKey } from "@/lib/dates";
import { weekdayShort } from "@/data/dates";
import { formatEur } from "@/lib/format";
import { useAdmin, useAdminLoad } from "../context";
import { Loadable, Panel } from "../parts";
import { useToday } from "@/hooks/use-today";
import { ReportsSkeleton } from "../skeletons";

function KpiCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-5">
      <dt className="text-[13px] text-ink-muted">{label}</dt>
      <dd className="font-display text-4xl leading-none">{value}</dd>
    </div>
  );
}

function DayBar({ label, count, max }: { label: string; count: number; max: number }) {
  return (
    <li className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
      <strong className="text-sm">{count}</strong>
      <span aria-hidden="true" className="w-full max-w-14 rounded-t-[10px] bg-brand" style={{ height: `${Math.max(2, (150 * count) / max)}px` }} />
      <span className="text-xs text-ink-muted">{label}</span>
    </li>
  );
}

function ServiceBar({ name, total, max }: { name: string; total: number; max: number }) {
  const { lang } = useAdmin();
  return (
    <li className="flex flex-col gap-1.5">
      <div className="flex justify-between gap-3 text-sm">
        <span>{name}</span>
        <strong>{formatEur(total, lang)}</strong>
      </div>
      <span aria-hidden="true" className="h-2.5 overflow-hidden rounded-pill bg-surface-tint">
        <span className="block h-full rounded-pill bg-action" style={{ width: `${(100 * total) / max}%` }} />
      </span>
    </li>
  );
}

export function ReportsSection() {
  const { t, lang, version, services } = useAdmin();
  const today = useToday();
  const { year, month } = parseKey(today);
  const state = useAdminLoad(() => api.listAppointments({ from: toKey(year, month, 1), to: toKey(year, month, daysInMonth(year, month)) }), [today, version]);

  return (
    <Loadable state={state} skeleton={<ReportsSkeleton />}>
      {(all) => {
        const paid = all.filter((a) => a.payment === "paid");
        const live = all.filter((a) => a.status !== "cancelled");
        const cancelled = all.length - live.length;
        const perDay = [1, 2, 3, 4, 5, 6, 7].map((day) => live.filter((a) => isoWeekday(a.date) === day).length);
        const maxDay = Math.max(1, ...perDay);
        const perService = services.map((s) => ({ name: s.name[lang], total: paid.filter((a) => a.serviceId === s.id).reduce((sum, a) => sum + a.priceEur, 0) }));
        const maxService = Math.max(1, ...perService.map((s) => s.total));
        const kpis = [
          [t.kpiTotal, String(all.length)],
          [t.kpiConfirmed, String(all.filter((a) => a.status === "confirmed").length)],
          [t.kpiRevenue, formatEur(paid.reduce((sum, a) => sum + a.priceEur, 0), lang)],
          [t.kpiCancel, `${all.length ? Math.round((100 * cancelled) / all.length) : 0}%`],
        ];
        return (
          <div className="flex animate-rise flex-col gap-5">
            <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,180px),1fr))] gap-3">
              {kpis.map(([label, value]) => (
                <KpiCard key={label} label={label} value={value} />
              ))}
            </dl>
            <div className="grid items-start gap-5 xl:grid-cols-2">
              <Panel>
                <h2 className="type-heading-sm">{t.byDay}</h2>
                {/* The numbers are printed on the bars, so the chart reads without colour. */}
                <ul className="flex h-52 items-end gap-2 sm:gap-4">
                  {perDay.map((count, i) => (
                    <DayBar key={i} label={weekdayShort[lang][i]} count={count} max={maxDay} />
                  ))}
                </ul>
              </Panel>
              <Panel>
                <h2 className="type-heading-sm">{t.bySvc}</h2>
                <ul className="flex flex-col gap-3.5">
                  {perService.map((s) => (
                    <ServiceBar key={s.name} name={s.name} total={s.total} max={maxService} />
                  ))}
                </ul>
              </Panel>
            </div>
            {api.mode === "demo" ? <span className="text-[13px] text-ink-muted">{t.repNoteDemo}</span> : null}
          </div>
        );
      }}
    </Loadable>
  );
}
