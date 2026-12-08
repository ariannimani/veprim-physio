import { toMinutes, fromMinutes, type DateKey } from "../dates";

export type DayHours = { open: boolean; from: string; to: string };
export type Slot = { time: string; available: boolean };
export type Busy = { time: string; minutes: number };

/** Appointments start on the half hour. */
export const SLOT_STEP_MINUTES = 30;
/** Online bookings need at least this much notice. */
export const LEAD_MINUTES = 60;
/** Bookings are stored in 15-minute blocks; every duration must be a multiple. */
export const BLOCK_MINUTES = 15;

export function overlaps(aStart: number, aMinutes: number, bStart: number, bMinutes: number) {
  return aStart < bStart + bMinutes && bStart < aStart + aMinutes;
}

/**
 * The start times offered for one day.
 *
 * This is the single definition of availability. The browser uses it to draw
 * the slot list; the server runs the same function again before it accepts a
 * booking, and the database's unique rule on time blocks is the final guard.
 */
export function computeSlots(input: {
  date: DateKey;
  minutes: number;
  hours: DayHours | undefined;
  blocked: boolean;
  busy: Busy[];
  now: { date: DateKey; minutes: number };
  /** Staff may book at short notice; patients may not. */
  leadMinutes?: number;
}): Slot[] {
  const { date, minutes, hours, blocked, busy, now, leadMinutes = LEAD_MINUTES } = input;
  if (!hours?.open || blocked || date < now.date) return [];

  const open = toMinutes(hours.from);
  const close = toMinutes(hours.to);
  const slots: Slot[] = [];

  for (let start = open; start + minutes <= close; start += SLOT_STEP_MINUTES) {
    const tooSoon = date === now.date && start < now.minutes + leadMinutes;
    const taken = busy.some((b) => overlaps(start, minutes, toMinutes(b.time), b.minutes));
    slots.push({ time: fromMinutes(start), available: !tooSoon && !taken });
  }
  return slots;
}

/** Whether one specific start time can be booked. */
export function isBookable(input: Parameters<typeof computeSlots>[0] & { time: string }) {
  return computeSlots(input).some((slot) => slot.time === input.time && slot.available);
}
