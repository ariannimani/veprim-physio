import { addDays, clinicNow, isDateKey, isTime } from "../../lib/dates";
import { bookingMinutes } from "../../lib/booking/services";
import { isEmail, isName, isPhone } from "../../lib/validation";
import { Failure, type Env } from "../http";
import { appointmentAudit } from "./audit";
import { BOOKING_WINDOW_DAYS, HOLD_MS, toAppointment, type AppointmentRow } from "./rows";
import { getService } from "./services";
import { bookableDoctor, mainDoctorId } from "./doctors";
import { assertBookable, blocksFor, claimBlock, claimBlocks, releaseExpired, slotInput } from "./slots";

type NewAppointment = {
  serviceId: string;
  date: string;
  time: string;
  patient: { name: string; phone: string; email: string };
  source: "online" | "staff";
  /** Staff choose; an online booking always goes to the main doctor (leave it out). */
  doctorId?: unknown;
  payment: "pending" | "clinic" | "paid";
  lang: string;
  tokenHash: string | null;
  actor: string;
};

/**
 * Creates an appointment and claims its time blocks in one transaction.
 *
 * The slot is checked first for a clear error message, but the check is not
 * what prevents double booking: two requests can pass it at the same moment.
 * The primary key on appointment_blocks is the guard. If any block is already
 * owned, D1 rejects the batch and nothing is written.
 */
export async function createAppointment(env: Env, input: NewAppointment) {
  const online = input.source === "online";
  const service = await getService(env, input.serviceId);
  const patient = { name: input.patient.name.trim(), phone: input.patient.phone.trim(), email: input.patient.email.trim() };
  // Staff may book someone with no email or phone (a walk-in); online bookings need both.
  const emailOk = patient.email === "" ? !online : isEmail(patient.email);
  const phoneOk = patient.phone === "" ? !online : isPhone(patient.phone);
  if (!service || (online && !service.active) || !isDateKey(input.date) || !isTime(input.time) || !isName(patient.name) || !phoneOk || !emailOk) {
    throw new Failure("invalid");
  }
  if (online && input.date > addDays(clinicNow().date, BOOKING_WINDOW_DAYS)) throw new Failure("closed");

  const doctorId = online ? await mainDoctorId(env) : (await bookableDoctor(env, input.doctorId)).id;
  assertBookable(await slotInput(env, bookingMinutes(service), doctorId, input.date, !online), input.time);

  const now = Date.now();
  const uid = crypto.randomUUID();
  const holdExpiresAt = online ? now + HOLD_MS : null;
  const paidWord = input.payment === "paid" ? ["paguar në klinikë", "paid at clinic"] : ["paguhet në klinikë", "pay at clinic"];

  await claimBlocks(env, [
    ...releaseExpired(env, now),
    env.DB.prepare(
      `INSERT INTO appointments (uid, service_id, doctor_id, date, time, minutes, price_eur, name, phone, email, status, payment, source, lang, token_hash, hold_expires_at, created_at, updated_at)
       VALUES (?1, ?2, ?17, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?16)`,
    ).bind(uid, service.id, input.date, input.time, bookingMinutes(service), service.priceEur, patient.name, patient.phone, patient.email, online ? "pending" : "confirmed", input.payment, input.source, input.lang === "en" ? "en" : "sq", input.tokenHash, holdExpiresAt, now, doctorId),
    ...blocksFor(input.time, bookingMinutes(service)).map((block) =>
      env.DB.prepare("INSERT INTO appointment_blocks (doctor_id, date, block, appointment_id) SELECT ?4, ?1, ?2, id FROM appointments WHERE uid = ?3").bind(input.date, block, uid, doctorId),
    ),
    env.DB.prepare(
      `INSERT INTO audit_log (at, actor, text_sq, text_en)
       SELECT ?1, ?2, 'VT-' || id || ?3, 'VT-' || id || ?4 FROM appointments WHERE uid = ?5`,
    ).bind(now, input.actor, online ? ": rezervim online, në pritje të pagesës" : `: u shtua nga stafi (${paidWord[0]})`, online ? ": online booking, pending payment" : `: added by staff (${paidWord[1]})`, uid),
  ]);
  const row = await env.DB.prepare("SELECT * FROM appointments WHERE uid = ?1").bind(uid).first<AppointmentRow>();
  if (!row) throw new Error("appointment missing after insert");
  return { row, service };
}

export async function getAppointmentRow(env: Env, id: number) {
  const row = await env.DB.prepare("SELECT * FROM appointments WHERE id = ?1").bind(id).first<AppointmentRow>();
  if (!row) throw new Failure("not_found");
  return row;
}

export async function abandon(env: Env, id: number, tokenHash: string) {
  const now = Date.now();
  await env.DB.batch([
    env.DB.prepare("DELETE FROM appointment_blocks WHERE appointment_id IN (SELECT id FROM appointments WHERE id = ?1 AND token_hash = ?2 AND status = 'pending')").bind(id, tokenHash),
    env.DB.prepare("UPDATE appointments SET status = 'cancelled', payment = 'none', updated_at = ?3 WHERE id = ?1 AND token_hash = ?2 AND status = 'pending'").bind(id, tokenHash, now),
  ]);
}

export async function listAppointments(env: Env, from: string, to: string) {
  if (!isDateKey(from) || !isDateKey(to) || to < from || to > addDays(from, 400)) throw new Failure("invalid");
  const now = Date.now();
  await env.DB.batch(releaseExpired(env, now));
  const { results } = await env.DB.prepare("SELECT * FROM appointments WHERE date BETWEEN ?1 AND ?2 ORDER BY date, time").bind(from, to).all<AppointmentRow>();
  return results.map(toAppointment);
}

const freeBlocks = (env: Env, id: number) => env.DB.prepare("DELETE FROM appointment_blocks WHERE appointment_id = ?1").bind(id);

/** Where an appointment moves to. `doctorId` left out keeps its doctor. */
export type Move = { date: string; time: string; doctorId?: unknown };

/** The doctor a move asks for (or the appointment's own), and the words the audit log adds when it changes. */
async function moveDoctor(env: Env, row: AppointmentRow, requested: unknown) {
  const doctor = await bookableDoctor(env, requested === undefined ? String(row.doctor_id) : requested, row.doctor_id);
  const changed = doctor.id !== row.doctor_id;
  return { id: doctor.id, sq: changed ? `, te ${doctor.name}` : "", en: changed ? `, with ${doctor.name}` : "" };
}

export async function reschedule(env: Env, id: number, move: Move, actor: string) {
  const row = await getAppointmentRow(env, id);
  const { date, time } = move;
  if (row.status === "cancelled" || !isDateKey(date) || !isTime(time)) throw new Failure("invalid");
  const doctor = await moveDoctor(env, row, move.doctorId);
  assertBookable(await slotInput(env, row.minutes, doctor.id, date, true, id), time);
  const now = Date.now();
  await claimBlocks(env, [
    ...releaseExpired(env, now),
    freeBlocks(env, id),
    ...blocksFor(time, row.minutes).map((block) => claimBlock(env, doctor.id, date, block, id)),
    env.DB.prepare("UPDATE appointments SET date = ?2, time = ?3, doctor_id = ?5, updated_at = ?4 WHERE id = ?1").bind(id, date, time, now, doctor.id),
    appointmentAudit(env, actor, id, `u shty në ${date} ${time}${doctor.sq}`, `rescheduled to ${date} ${time}${doctor.en}`),
  ]);
  return getAppointmentRow(env, id);
}

export async function cancel(env: Env, id: number, actor: string) {
  const row = await getAppointmentRow(env, id);
  if (row.status !== "cancelled") {
    await env.DB.batch([
      freeBlocks(env, id),
      env.DB.prepare("UPDATE appointments SET status = 'cancelled', payment = CASE payment WHEN 'paid' THEN 'refund_due' ELSE 'none' END, hold_expires_at = NULL, updated_at = ?2 WHERE id = ?1").bind(id, Date.now()),
      appointmentAudit(env, actor, id, "u anulua", "cancelled"),
    ]);
  }
  return getAppointmentRow(env, id);
}

/**
 * Brings a cancelled appointment back, at its original time or a new one.
 * The time's blocks are claimed in one batch, exactly as for a new booking,
 * so a restore can never double-book. Going back to its own time checks
 * nothing else, so a mistaken cancellation can be undone even after the time
 * has passed; a new time follows the same rules as rescheduling.
 */
export async function restore(env: Env, id: number, move: Move, actor: string) {
  const row = await getAppointmentRow(env, id);
  const { date, time } = move;
  if (row.status !== "cancelled" || !isDateKey(date) || !isTime(time)) throw new Failure("invalid");
  const doctor = await moveDoctor(env, row, move.doctorId);
  if (date !== row.date || time !== row.time || doctor.id !== row.doctor_id) assertBookable(await slotInput(env, row.minutes, doctor.id, date, true, id), time);
  const now = Date.now();
  await claimBlocks(env, [
    ...releaseExpired(env, now),
    ...blocksFor(time, row.minutes).map((block) => claimBlock(env, doctor.id, date, block, id)),
    // Money that was never refunded still counts; otherwise the patient pays at the clinic.
    env.DB.prepare("UPDATE appointments SET status = 'confirmed', date = ?3, time = ?4, doctor_id = ?5, payment = CASE payment WHEN 'refund_due' THEN 'paid' ELSE 'clinic' END, updated_at = ?2 WHERE id = ?1 AND status = 'cancelled'").bind(id, now, date, time, doctor.id),
    appointmentAudit(env, actor, id, `u rikthye në ${date} ${time}${doctor.sq}`, `restored to ${date} ${time}${doctor.en}`),
  ]);
  return getAppointmentRow(env, id);
}
