"use client";

import type { Appointment, Schedule } from "@/lib/api";
import { cn } from "@/lib/cn";
import { formatLongDate, isoWeekday, parseKey, toMinutes, type DateKey } from "@/lib/dates";
import { weekdayShort } from "@/data/dates";
import { useAdmin } from "../context";
import { doctorPalette } from "@/lib/booking/doctors";
import { doctorColor, doctorName, manyDoctors, scrollToSaved, serviceName } from "../parts";
import { isClosed, layoutLanes, timeAxis, type Lane } from "./helpers";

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

function AppointmentBlock({ appointment: a, start, lane, showDoctor, onOpen }: { appointment: Appointment; start: number; lane: Lane; showDoctor: boolean; onOpen: (a: Appointment) => void }) {
  const ctx = useAdmin();
  const saved = ctx.justSaved?.id === a.id;
  const doctor = showDoctor ? doctorName(a, ctx) : null;
  // With more than one doctor, the block takes its doctor's colour; a dashed border still marks an unpaid hold.
  const color = manyDoctors(ctx) ? doctorColor(a, ctx) : null;
  return (
    <button
      type="button"
      ref={saved ? scrollToSaved : undefined}
      onClick={() => onOpen(a)}
      aria-label={`${a.time} ${a.patient.name}, ${serviceName(a, ctx)}${doctor ? `, ${doctor}` : ""}, ${ctx.t.status[a.status]}`}
      title={doctor ?? undefined}
      className={cn(
        "absolute flex flex-col overflow-hidden rounded-[10px] border-l-4 px-2 py-1 text-left text-xs leading-tight hover:brightness-95",
        a.status === "pending" ? "border-dashed border-pending-ink bg-pending text-pending-ink" : "border-brand bg-confirmed text-ink",
        a.status === "pending" && color && "border-2 border-l-4",
        saved && "z-10 animate-blink ring-3 ring-accent",
      )}
      style={{
        top: (toMinutes(a.time) - start) * SCALE + 1,
        height: a.minutes * SCALE - 2,
        // Overlapping appointments (different doctors) share the column's width.
        left: `calc(${(lane.lane / lane.lanes) * 100}% + 4px)`,
        width: `calc(${100 / lane.lanes}% - 8px)`,
        ...(color ? (a.status === "pending" ? { borderColor: color.strong } : { borderColor: color.strong, backgroundColor: color.soft }) : {}),
      }}
    >
      <strong className="truncate">
        {a.time} {a.patient.name}
      </strong>
      {/* A half-hour block has room for one line only. */}
      {a.minutes > 30 ? <span className="truncate">{doctor ?? serviceName(a, ctx)}</span> : null}
    </button>
  );
}

function DayColumn({ appointments, start, end, showDoctor, onOpen }: { appointments: Appointment[]; start: number; end: number; showDoctor: boolean; onOpen: (a: Appointment) => void }) {
  const lanes = layoutLanes(appointments);
  return (
    <div
      className="relative border-l border-line bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_65px,var(--color-line)_65px,var(--color-line)_66px)]"
      style={{ height: (end - start) * SCALE }}
    >
      {appointments.map((a) => (
        <AppointmentBlock key={a.id} appointment={a} start={start} lane={lanes.get(a.id) ?? { lane: 0, lanes: 1 }} showDoctor={showDoctor} onOpen={onOpen} />
      ))}
    </div>
  );
}

function LegendItem({ swatch, label, style }: { swatch: string; label: string; style?: React.CSSProperties }) {
  return (
    <span className="flex items-center gap-2">
      <span aria-hidden="true" className={cn("size-3.5 rounded-[4px] border-l-4", swatch)} style={style} />
      {label}
    </span>
  );
}

type TimelineProps = {
  dates: DateKey[];
  today: DateKey;
  appointments: Appointment[];
  schedule: Schedule;
  /** Name the doctor on each appointment: there is more than one and all are shown. */
  showDoctor: boolean;
  onOpen: (a: Appointment) => void;
  onAdd: (date: string) => void;
};

export function Timeline({ dates, today, appointments, schedule, showDoctor, onOpen, onAdd }: TimelineProps) {
  const ctx = useAdmin();
  const { t } = ctx;
  const { start, end, hours } = timeAxis(schedule, appointments);
  // Doctors who have appointments in view, in the doctors' own order, for the legend.
  const shownDoctors = manyDoctors(ctx) ? ctx.doctors.filter((d) => appointments.some((a) => a.doctorId === d.id)) : [];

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
            <DayColumn key={date} appointments={appointments.filter((a) => a.date === date)} start={start} end={end} showDoctor={showDoctor} onOpen={onOpen} />
          ))}
        </div>
      </div>
      {dates.length === 1 && !appointments.some((a) => a.date === dates[0]) ? <p className="text-sm text-ink-muted">{t.noneToday}</p> : null}
      <div className="flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-ink-muted">
        {shownDoctors.map((d) => (
          <LegendItem key={d.id} swatch="" label={d.name} style={{ borderColor: doctorPalette[d.color].strong, backgroundColor: doctorPalette[d.color].soft }} />
        ))}
        {shownDoctors.length ? null : <LegendItem swatch="border-brand bg-confirmed" label={t.status.confirmed} />}
        <LegendItem swatch="border-dashed border-pending-ink bg-pending" label={t.status.pending} />
      </div>
    </div>
  );
}
