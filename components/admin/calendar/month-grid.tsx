"use client";

import type { Appointment, Schedule } from "@/lib/api";
import { weekdayNames } from "@/data/dates";
import { cn } from "@/lib/cn";
import { daysInMonth, formatLongDate, isoWeekday, parseKey, toKey, type DateKey } from "@/lib/dates";
import { weekdayShort } from "@/data/dates";
import { useAdmin } from "../context";
import { doctorPalette } from "@/lib/booking/doctors";
import { manyDoctors, scrollToSaved } from "../parts";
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

/** A day's appointments split by doctor: one small count in each doctor's colour. */
function DoctorCounts({ appointments }: { appointments: Appointment[] }) {
  const { doctors } = useAdmin();
  return (
    <span className="flex flex-wrap gap-1">
      {doctors.map((d) => {
        const n = appointments.filter((a) => a.doctorId === d.id).length;
        return n ? (
          <span key={d.id} title={d.name} className="rounded-pill px-1.5 py-0.5 text-[11px] font-bold" style={{ backgroundColor: doctorPalette[d.color].soft, boxShadow: `inset 0 0 0 1.5px ${doctorPalette[d.color].strong}` }}>
            {n}
          </span>
        ) : null;
      })}
    </span>
  );
}

function MonthDay({ date, today, appointments, closed, onOpenDay }: { date: DateKey; today: DateKey; appointments: Appointment[]; closed: boolean; onOpenDay: (date: DateKey) => void }) {
  const ctx = useAdmin();
  const { t, lang, justSaved } = ctx;
  const saved = justSaved?.date === date;
  const count = appointments.length;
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
      {count && manyDoctors(ctx) ? (
        <DoctorCounts appointments={appointments} />
      ) : count ? (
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
        <MonthDay key={date} date={date} today={today} appointments={appointments.filter((a) => a.date === date)} closed={isClosed(schedule, date)} onOpenDay={onOpenDay} />
      ))}
    </div>
  );
}
