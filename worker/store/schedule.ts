import type { BlockedDate, Schedule } from "../../lib/api/types";
import type { DayHours } from "../../lib/booking/slots";
import { addDays, clinicNow, isDateKey, isTime } from "../../lib/dates";
import { Failure, type Env } from "../http";
import { auditStatement } from "./audit";
import { BOOKING_WINDOW_DAYS, type HoursRow } from "./rows";

export const toDayHours = (row: HoursRow): DayHours => ({ open: row.open === 1, from: row.from_time, to: row.to_time });

export async function getSchedule(env: Env): Promise<Schedule> {
  const today = clinicNow().date;
  const [hours, blocked] = await env.DB.batch([
    env.DB.prepare("SELECT weekday, open, from_time, to_time FROM hours ORDER BY weekday"),
    env.DB.prepare("SELECT date, reason FROM blocked_dates WHERE date >= ?1 ORDER BY date").bind(today),
  ]);
  const byDay = new Map((hours.results as (HoursRow & { weekday: number })[]).map((h) => [h.weekday, h]));
  return {
    hours: [1, 2, 3, 4, 5, 6, 7].map((day): DayHours => {
      const h = byDay.get(day);
      return h ? toDayHours(h) : { open: false, from: "09:00", to: "17:00" };
    }),
    blocked: blocked.results as BlockedDate[],
    bookableUntil: addDays(today, BOOKING_WINDOW_DAYS),
  };
}

export async function setHours(env: Env, hours: unknown, actor: string) {
  if (!Array.isArray(hours) || hours.length !== 7) throw new Failure("invalid");
  const clean = hours.map((h: Record<string, unknown>) => {
    if (typeof h?.open !== "boolean" || typeof h.from !== "string" || typeof h.to !== "string" || !isTime(h.from) || !isTime(h.to) || (h.open && h.from >= h.to)) throw new Failure("invalid");
    return { open: h.open, from: h.from, to: h.to };
  });
  await env.DB.batch([
    ...clean.map((h, i) =>
      env.DB.prepare("INSERT INTO hours (weekday, open, from_time, to_time) VALUES (?1, ?2, ?3, ?4) ON CONFLICT (weekday) DO UPDATE SET open = ?2, from_time = ?3, to_time = ?4").bind(i + 1, h.open ? 1 : 0, h.from, h.to),
    ),
    auditStatement(env, actor, "Orari i punës u ndryshua", "Working hours changed"),
  ]);
}

export async function addBlockedDate(env: Env, date: string, reason: string, actor: string) {
  if (!isDateKey(date)) throw new Failure("invalid");
  await env.DB.batch([
    env.DB.prepare("INSERT INTO blocked_dates (date, reason) VALUES (?1, ?2) ON CONFLICT (date) DO UPDATE SET reason = ?2").bind(date, reason.trim().slice(0, 120)),
    auditStatement(env, actor, `Datë e bllokuar: ${date}`, `Blocked date: ${date}`),
  ]);
}

export async function removeBlockedDate(env: Env, date: string, actor: string) {
  if (!isDateKey(date)) throw new Failure("invalid");
  await env.DB.batch([env.DB.prepare("DELETE FROM blocked_dates WHERE date = ?1").bind(date), auditStatement(env, actor, `Bllokimi u hoq: ${date}`, `Block removed: ${date}`)]);
}
