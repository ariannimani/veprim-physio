import type { Appointment, Schedule } from "@/lib/api";
import { addDays, isoWeekday, toMinutes, type DateKey } from "@/lib/dates";

export type View = "day" | "week" | "month";

/** Monday to Saturday, plus Sunday only when the clinic opens or has a booking that day. */
export function visibleWeek(monday: DateKey, schedule: Schedule, appointments: Appointment[]) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  return days.filter((date, i) => i < 6 || schedule.hours[6]?.open || appointments.some((a) => a.date === date));
}

/** Whether the clinic takes no bookings on a date: outside working days, or blocked. */
export function isClosed(schedule: Schedule, date: DateKey) {
  return !schedule.hours[isoWeekday(date) - 1]?.open || schedule.blocked.some((b) => b.date === date);
}

/** The timeline's vertical axis in minutes of the day, with the full hours to label. */
export function timeAxis(schedule: Schedule, appointments: Appointment[]) {
  // The axis spans the earliest opening to the latest closing, widened by any appointment outside it.
  const open = schedule.hours.filter((h) => h.open);
  let start = Math.min(...open.map((h) => toMinutes(h.from)), 9 * 60);
  let end = Math.max(...open.map((h) => toMinutes(h.to)), 17 * 60);
  for (const a of appointments) {
    start = Math.min(start, toMinutes(a.time));
    end = Math.max(end, toMinutes(a.time) + a.minutes);
  }
  start = Math.floor(start / 60) * 60;
  end = Math.ceil(end / 60) * 60;
  const hours = Array.from({ length: (end - start) / 60 }, (_, i) => start + i * 60);
  return { start, end, hours };
}

export type Lane = { lane: number; lanes: number };

/**
 * Side-by-side columns for a day's appointments. Two doctors can see patients
 * at the same time, so appointments may overlap: each group of overlapping
 * ones shares the day's width, and each takes the first column free at its
 * start. Appointments that overlap nothing keep the full width.
 */
export function layoutLanes(appointments: Appointment[]) {
  const sorted = [...appointments].sort((a, b) => toMinutes(a.time) - toMinutes(b.time) || b.minutes - a.minutes);
  const result = new Map<string, Lane>();
  let group: { id: string; lane: number }[] = [];
  let laneEnds: number[] = [];
  let groupEnd = -1;
  const closeGroup = () => {
    for (const item of group) result.set(item.id, { lane: item.lane, lanes: laneEnds.length });
    group = [];
    laneEnds = [];
  };
  for (const a of sorted) {
    const start = toMinutes(a.time);
    const end = start + a.minutes;
    if (start >= groupEnd) closeGroup();
    let lane = laneEnds.findIndex((laneEnd) => laneEnd <= start);
    if (lane === -1) lane = laneEnds.push(end) - 1;
    else laneEnds[lane] = end;
    group.push({ id: a.id, lane });
    groupEnd = Math.max(groupEnd, end);
  }
  closeGroup();
  return result;
}
