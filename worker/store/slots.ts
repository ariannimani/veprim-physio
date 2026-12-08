import { BLOCK_MINUTES, computeSlots, isBookable } from "../../lib/booking/slots";
import { bookingMinutes } from "../../lib/booking/services";
import { clinicNow, isDateKey, isoWeekday, toMinutes, type DateKey } from "../../lib/dates";
import { Failure, type Env } from "../http";
import type { HoursRow } from "./rows";
import { toDayHours } from "./schedule";
import { bookableDoctor, mainDoctorId } from "./doctors";
import { getService } from "./services";

/** Statements that give back the slots of bookings whose payment window has passed. */
export function releaseExpired(env: Env, now: number) {
  return [
    env.DB.prepare("DELETE FROM appointment_blocks WHERE appointment_id IN (SELECT id FROM appointments WHERE status = 'pending' AND hold_expires_at <= ?1)").bind(now),
    env.DB.prepare("UPDATE appointments SET status = 'cancelled', payment = 'none', updated_at = ?1 WHERE status = 'pending' AND hold_expires_at <= ?1").bind(now),
  ];
}

/** The 15-minute block numbers an appointment occupies on its day. */
export function blocksFor(time: string, minutes: number) {
  const first = Math.floor(toMinutes(time) / BLOCK_MINUTES);
  return Array.from({ length: Math.ceil(minutes / BLOCK_MINUTES) }, (_, i) => first + i);
}

/** Everything `computeSlots` needs for one day in one doctor's diary, read in a single round trip. */
export async function slotInput(env: Env, minutes: number, doctorId: number, date: DateKey, staff: boolean, ignoreId?: number) {
  const now = Date.now();
  const [hours, blocked, busy] = await env.DB.batch([
    env.DB.prepare("SELECT open, from_time, to_time FROM hours WHERE weekday = ?1").bind(isoWeekday(date)),
    env.DB.prepare("SELECT 1 FROM blocked_dates WHERE date = ?1").bind(date),
    env.DB.prepare(
      "SELECT time, minutes FROM appointments WHERE date = ?1 AND doctor_id = ?4 AND id != ?2 AND (status = 'confirmed' OR (status = 'pending' AND hold_expires_at > ?3))",
    ).bind(date, ignoreId ?? -1, now, doctorId),
  ]);
  const h = hours.results[0] as HoursRow | undefined;
  return {
    date,
    minutes,
    hours: h ? toDayHours(h) : undefined,
    blocked: blocked.results.length > 0,
    busy: busy.results as { time: string; minutes: number }[],
    now: clinicNow(),
    leadMinutes: staff ? 0 : undefined,
  };
}

/** Free start times in one doctor's diary. Patients always see the main doctor's (`doctorId` undefined). */
export async function getSlots(env: Env, serviceId: string, date: string, staff: boolean, doctorId?: string, ignoreId?: number) {
  const service = await getService(env, serviceId);
  if (!service || !isDateKey(date)) throw new Failure("invalid");
  const doctor = staff && doctorId !== undefined ? (await bookableDoctor(env, doctorId, await doctorOf(env, ignoreId))).id : await mainDoctorId(env);
  return computeSlots(await slotInput(env, bookingMinutes(service), doctor, date, staff, ignoreId));
}

/** The doctor an existing appointment is with, so its own (possibly inactive) doctor can still be asked about. */
async function doctorOf(env: Env, appointmentId?: number) {
  if (appointmentId === undefined) return undefined;
  const row = await env.DB.prepare("SELECT doctor_id FROM appointments WHERE id = ?1").bind(appointmentId).first<{ doctor_id: number }>();
  return row?.doctor_id;
}

/** The statement that claims one 15-minute block of a doctor's day for an appointment. */
export const claimBlock = (env: Env, doctorId: number, date: string, block: number, appointmentId: number) =>
  env.DB.prepare("INSERT INTO appointment_blocks (doctor_id, date, block, appointment_id) VALUES (?1, ?2, ?3, ?4)").bind(doctorId, date, block, appointmentId);

/** Refuses a start time the clinic is closed for (`closed`) or that is no longer free (`slot_taken`). */
export function assertBookable(slot: Awaited<ReturnType<typeof slotInput>>, time: string) {
  if (!slot.hours?.open || slot.blocked) throw new Failure("closed");
  if (!isBookable({ ...slot, time })) throw new Failure("slot_taken");
}

function isUniqueViolation(error: unknown) {
  const message = typeof error === "object" && error !== null && "message" in error ? error.message : undefined;
  return /UNIQUE constraint failed/i.test(String(message ?? error));
}

/**
 * Runs a batch that claims time blocks. The batch is one transaction: if any
 * block is already owned, the primary key on appointment_blocks makes D1
 * reject all of it, and the caller is told the slot is taken.
 */
export async function claimBlocks(env: Env, statements: D1PreparedStatement[]) {
  try {
    await env.DB.batch(statements);
  } catch (error) {
    if (isUniqueViolation(error)) throw new Failure("slot_taken");
    throw error;
  }
}
