"use client";

import type { Appointment, Schedule } from "@/lib/api";
import { weekdayNames } from "@/data/dates";
import { cn } from "@/lib/cn";
import { daysInMonth, formatLongDate, isoWeekday, parseKey, toKey, type DateKey } from "@/lib/dates";
import { weekdayShort } from "@/data/dates";
import { useAdmin } from "../context";
import { scrollToSaved } from "../parts";
import { isClosed } from "./helpers";

function WeekdayLabel({ short, full }: { short: string; full: string }) {
  return (
    <span title={full} className="pb-1 text-center text-xs font-bold text-ink-muted">
      {short}
    </span>
  );
}

/** An empty cell before the 1st, so the month starts under its weekday. */
function LeadingCell() {
  return <span />;
}

function MonthDay({ date, today, count, closed, onOpenDay }: { date: DateKey; today: DateKey; count: number; closed: boolean; onOpenDay: (date: DateKey) => void }) {
  const { t, lang, justSaved } = useAdmin();
  const saved = justSaved?.date === date;
  return (
    <button
      type="button"
      ref={saved ? scrollToSaved : undefined}
      onClick={() => onOpenDay(date)}
      aria-label={`${formatLongDate(date, lang)}, ${closed && !count ? t.closedDay : `${count} ${t.apptsLong}`}`}
      className={cn(
        "flex min-h-16 flex-col items-start gap-1 rounded-sm border p-1.5 text-left hover:brightness-95 sm:min-h-22 sm:p-2.5",
        closed ? "bg-ground" : "bg-surface",
        date === today ? "border-brand" : "border-line",
        saved && "animate-blink ring-3 ring-accent",
      )}
    >
      <strong className="text-sm">{parseKey(date).day}</strong>
      {count ? (
        <span className="rounded-pill bg-confirmed px-1.5 py-0.5 text-[11px] font-bold sm:px-2">
          {count}
          <span className="max-sm:hidden"> {t.apptsShort}</span>
        </span>
      ) : closed ? (
        <span className="text-[11px] text-ink-muted max-sm:hidden">{t.closedDay}</span>
      ) : null}
    </button>
  );
}

export function MonthGrid({ anchor, today, appointments, schedule, onOpenDay }: { anchor: DateKey; today: DateKey; appointments: Appointment[]; schedule: Schedule; onOpenDay: (date: DateKey) => void }) {
  const { lang } = useAdmin();
  const { year, month } = parseKey(anchor);
  const lead = isoWeekday(toKey(year, month, 1)) - 1;
  const days = Array.from({ length: daysInMonth(year, month) }, (_, i) => toKey(year, month, i + 1));
  return (
    <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
      {weekdayShort[lang].map((day, i) => (
        <WeekdayLabel key={day} short={day} full={weekdayNames[lang][i]} />
      ))}
      {Array.from({ length: lead }, (_, i) => (
        <LeadingCell key={`pad-${i}`} />
      ))}
      {days.map((date) => (
        <MonthDay key={date} date={date} today={today} count={appointments.filter((a) => a.date === date).length} closed={isClosed(schedule, date)} onOpenDay={onOpenDay} />
      ))}
    </div>
  );
}
