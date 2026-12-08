import { Failure, type Env } from "../http";
import { getAppointmentRow } from "./appointments";
import { appointmentAudit } from "./audit";
import type { AppointmentRow } from "./rows";

type VerifiedPayment = { appointmentId: number; provider: string; providerRef: string; succeeded: boolean };

/**
 * One row per provider reference. The unique (provider, provider_ref) rule
 * with OR IGNORE is what makes a repeated notification harmless.
 */
function paymentStatement(env: Env, row: AppointmentRow, input: VerifiedPayment, status: "declined" | "succeeded", now: number) {
  return env.DB.prepare(`INSERT OR IGNORE INTO payments (appointment_id, provider, provider_ref, status, amount_eur, created_at) VALUES (?1, ?2, ?3, '${status}', ?4, ?5)`).bind(row.id, input.provider, input.providerRef, row.price_eur, now);
}

/**
 * Records a provider's verified answer and, on success, confirms the
 * appointment. Safe to call twice with the same provider reference: the
 * second call changes nothing and returns the same appointment.
 */
export async function recordPayment(env: Env, input: VerifiedPayment) {
  const row = await getAppointmentRow(env, input.appointmentId);
  const now = Date.now();

  if (!input.succeeded) {
    await env.DB.batch([
      paymentStatement(env, row, input, "declined", now),
      appointmentAudit(env, "system", row.id, `pagesa u refuzua (${input.provider})`, `payment declined (${input.provider})`),
    ]);
    return row;
  }

  if (row.status === "confirmed") return row;
  // Money arrived for a booking whose hold had lapsed: keep the record and flag it for a refund by staff.
  const lapsed = row.status !== "pending" || (row.hold_expires_at ?? 0) <= now;

  await env.DB.batch([
    paymentStatement(env, row, input, "succeeded", now),
    lapsed
      ? env.DB.prepare("UPDATE appointments SET payment = 'refund_due', updated_at = ?2 WHERE id = ?1 AND status != 'confirmed'").bind(row.id, now)
      : env.DB.prepare("UPDATE appointments SET status = 'confirmed', payment = 'paid', hold_expires_at = NULL, updated_at = ?2 WHERE id = ?1 AND status = 'pending'").bind(row.id, now),
    lapsed
      ? appointmentAudit(env, "system", row.id, "pagesa mbërriti pas skadimit, për rimbursim", "payment arrived after the hold expired, refund due")
      : appointmentAudit(env, "system", row.id, `pagesa u verifikua (${input.provider}), termini u konfirmua`, `payment verified (${input.provider}), appointment confirmed`),
  ]);
  const updated = await getAppointmentRow(env, row.id);
  if (lapsed) throw new Failure("expired");
  return updated;
}

/** Moves the payment state along one allowed step; any other change is refused. */
export async function setPayment(env: Env, id: number, from: string, to: string, actor: string, sq: string, en: string) {
  const row = await getAppointmentRow(env, id);
  if (row.payment !== from || (to === "paid" && row.status !== "confirmed")) throw new Failure("invalid");
  await env.DB.batch([
    env.DB.prepare("UPDATE appointments SET payment = ?3, updated_at = ?4 WHERE id = ?1 AND payment = ?2").bind(id, from, to, Date.now()),
    appointmentAudit(env, actor, id, sq, en),
  ]);
  return getAppointmentRow(env, id);
}
