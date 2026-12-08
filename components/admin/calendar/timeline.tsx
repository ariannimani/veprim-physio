"use client";

import type { Appointment, Schedule } from "@/lib/api";
import { cn } from "@/lib/cn";
import { formatLongDate, isoWeekday, parseKey, toMinutes, type DateKey } from "@/lib/dates";
import { weekdayShort } from "@/data/dates";
import { useAdmin } from "../context";
import { scrollToSaved, serviceName } from "../parts";
import { isClosed, timeAxis } from "./helpers";

/** Pixels per minute on the vertical axis. */
const SCALE = 1.1;

function DayHeading({ date, today, closed, onAdd }: { date: DateKey; today: DateKey; closed: boolean; onAdd: (date: string) => void }) {
  const { t, lang } = useAdmin();
  return (
    <button
      type="button"
      onClick={() => onAdd(date)}
      aria-label={`${t.addAppt}: ${formatLongDate(date, lang)}`}
      className={cn("border-b border-l border-line px-2 py-2.5 text-center text-sm font-bold hover:bg-surface-tint", date === today ? "bg-brand text-on-brand hover:bg-brand" : "bg-ground")}
    >
      {weekdayShort[lang][isoWeekday(date) - 1]} {parseKey(date).day}
      {closed ? <span className="block text-[11px] font-medium opacity-80">{t.closedDay}</span> : null}
    </button>
  );
}

function HourLabel({ minute, start }: { minute: number; start: number }) {
  return (
    <span className="absolute right-1.5 -translate-y-1/2 text-[11px] text-ink-muted first:translate-y-0.5" style={{ top: (minute - start) * SCALE }}>
      {String(minute / 60).padStart(2, "0")}:00
    </span>
  );
}

function AppointmentBlock({ appointment: a, start, onOpen }: { appointment: Appointment; start: number; onOpen: (a: Appointment) => void }) {
  const ctx = useAdmin();
  const saved = ctx.justSaved?.id === a.id;
  return (
    <button
      type="button"
      ref={saved ? scrollToSaved : undefined}
      onClick={() => onOpen(a)}
      aria-label={`${a.time} ${a.patient.name}, ${serviceName(a, ctx)}, ${ctx.t.status[a.status]}`}
      className={cn(
        "absolute inset-x-1 flex flex-col overflow-hidden rounded-[10px] border-l-4 px-2 py-1 text-left text-xs leading-tight hover:brightness-95",
        a.status === "pending" ? "border-dashed border-pending-ink bg-pending text-pending-ink" : "border-brand bg-confirmed text-ink",
        saved && "z-10 animate-blink ring-3 ring-accent",
      )}
      style={{ top: (toMinutes(a.time) - start) * SCALE + 1, height: a.minutes * SCALE - 2 }}
    >
      <strong className="truncate">
        {a.time} {a.patient.name}
      </strong>
      {/* A half-hour block has room for one line only. */}
      {a.minutes > 30 ? <span className="truncate">{serviceName(a, ctx)}</span> : null}
    </button>
  );
}

function DayColumn({ appointments, start, end, onOpen }: { appointments: Appointment[]; start: number; end: number; onOpen: (a: Appointment) => void }) {
  return (
    <div
      className="relative border-l border-line bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_65px,var(--color-line)_65px,var(--color-line)_66px)]"
      style={{ height: (end - start) * SCALE }}
    >
      {appointments.map((a) => (
        <AppointmentBlock key={a.id} appointment={a} start={start} onOpen={onOpen} />
      ))}
    </div>
  );
}

function LegendItem({ swatch, label }: { swatch: string; label: string }) {
  return (
    <span className="flex items-center gap-2">
      <span aria-hidden="true" className={cn("size-3.5 rounded-[4px] border-l-4", swatch)} />
      {label}
    </span>
  );
}

export function Timeline({ dates, today, appointments, schedule, onOpen, onAdd }: { dates: DateKey[]; today: DateKey; appointments: Appointment[]; schedule: Schedule; onOpen: (a: Appointment) => void; onAdd: (date: string) => void }) {
  const { t } = useAdmin();
  const { start, end, hours } = timeAxis(schedule, appointments);

  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-x-auto rounded-md border border-line">
        <div className="grid" style={{ gridTemplateColumns: `44px repeat(${dates.length}, minmax(0, 1fr))`, minWidth: dates.length > 1 ? 720 : 280 }}>
          <span className="border-b border-line bg-ground" />
          {dates.map((date) => (
            <DayHeading key={date} date={date} today={today} closed={isClosed(schedule, date)} onAdd={onAdd} />
          ))}
          <div aria-hidden="true" className="relative" style={{ height: (end - start) * SCALE }}>
            {hours.map((minute) => (
              <HourLabel key={minute} minute={minute} start={start} />
            ))}
          </div>
          {dates.map((date) => (
            <DayColumn key={date} appointments={appointments.filter((a) => a.date === date)} start={start} end={end} onOpen={onOpen} />
          ))}
        </div>
      </div>
      {dates.length === 1 && !appointments.some((a) => a.date === dates[0]) ? <p className="text-sm text-ink-muted">{t.noneToday}</p> : null}
      <div className="flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-ink-muted">
        <LegendItem swatch="border-brand bg-confirmed" label={t.status.confirmed} />
        <LegendItem swatch="border-dashed border-pending-ink bg-pending" label={t.status.pending} />
      </div>
    </div>
  );
}
