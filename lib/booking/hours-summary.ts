import type { DayHours } from "./slots";

export type HoursLine = { first: number; last: number; hours: DayHours };

/**
 * Groups a week (Monday first) into runs of consecutive days with the same
 * hours, e.g. Monday–Friday 09:00–19:00, Saturday 09:00–14:00, Sunday closed.
 * `first` and `last` are indexes into the week.
 */
export function summariseHours(week: DayHours[]): HoursLine[] {
  const lines: HoursLine[] = [];
  const same = (a: DayHours, b: DayHours) => a.open === b.open && (!a.open || (a.from === b.from && a.to === b.to));
  week.forEach((hours, index) => {
    const previous = lines.at(-1);
    if (previous && previous.last === index - 1 && same(previous.hours, hours)) previous.last = index;
    else lines.push({ first: index, last: index, hours });
  });
  return lines;
}
