import { clinicTimeZone } from "../data/clinic";
import { monthNames, weekdayNames, weekdayShort } from "../data/dates";
import type { Locale } from "./i18n";

/*
 * Dates are handled as plain "YYYY-MM-DD" keys and times as "HH:MM" strings,
 * always meaning clinic local time (Europe/Tirane). Nothing here depends on
 * the visitor's own time zone, so a patient abroad sees the same slots.
 */
export type DateKey = string;

const pad = (n: number) => String(n).padStart(2, "0");

export function toKey(year: number, month: number, day: number): DateKey {
  return `${year}-${pad(month)}-${pad(day)}`;
}

export function parseKey(key: DateKey) {
  const [year, month, day] = key.split("-").map(Number);
  return { year, month, day };
}

function toUtc(key: DateKey) {
  const { year, month, day } = parseKey(key);
  return new Date(Date.UTC(year, month - 1, day));
}

export function isDateKey(value: string): value is DateKey {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const { year, month, day } = parseKey(value);
  const date = toUtc(value);
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

export function addDays(key: DateKey, days: number): DateKey {
  const date = toUtc(key);
  date.setUTCDate(date.getUTCDate() + days);
  return toKey(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
}

export function addMonths(key: DateKey, months: number): DateKey {
  const { year, month } = parseKey(key);
  const date = new Date(Date.UTC(year, month - 1 + months, 1));
  return toKey(date.getUTCFullYear(), date.getUTCMonth() + 1, 1);
}

/** 1 = Monday … 7 = Sunday. */
export function isoWeekday(key: DateKey) {
  return toUtc(key).getUTCDay() || 7;
}

export function daysInMonth(year: number, month: number) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function mondayOf(key: DateKey): DateKey {
  return addDays(key, 1 - isoWeekday(key));
}

export function toMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export function fromMinutes(total: number) {
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
}

export function isTime(value: string) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

/** The current date and minute of the day at the clinic. */
export function clinicNow(now: Date = new Date()): { date: DateKey; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: clinicTimeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return { date: toKey(get("year"), get("month"), get("day")), minutes: get("hour") * 60 + get("minute") };
}

/** "E martë, 9 dhjetor 2026" / "Tuesday, 9 December 2026". */
export function formatLongDate(key: DateKey, lang: Locale) {
  const { year, month, day } = parseKey(key);
  return `${weekdayNames[lang][isoWeekday(key) - 1]}, ${day} ${monthNames[lang][month - 1]} ${year}`;
}

/** "Mar, 9 dhjetor 2026" / "Tue, 9 December 2026": a full date that fits a form field. */
export function formatMediumDate(key: DateKey, lang: Locale) {
  const { year, month, day } = parseKey(key);
  return `${weekdayShort[lang][isoWeekday(key) - 1]}, ${day} ${monthNames[lang][month - 1]} ${year}`;
}

/** "Mar 9 dhj" / "Tue 9 Dec". */
export function formatShortDate(key: DateKey, lang: Locale) {
  const { month, day } = parseKey(key);
  return `${weekdayShort[lang][isoWeekday(key) - 1]} ${day} ${monthNames[lang][month - 1].slice(0, 3)}`;
}

export function formatMonth(key: DateKey, lang: Locale) {
  const { year, month } = parseKey(key);
  return `${monthNames[lang][month - 1]} ${year}`;
}
