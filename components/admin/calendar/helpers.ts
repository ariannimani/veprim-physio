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
