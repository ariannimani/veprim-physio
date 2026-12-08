import type { PatientSummary } from "../../lib/api/types";
import { summarisePatients } from "../../lib/booking/patients";
import { clinicNow } from "../../lib/dates";
import type { Env } from "../http";

export async function listPatients(env: Env): Promise<PatientSummary[]> {
  const { results } = await env.DB.prepare(
    `SELECT name, phone, email, date, time FROM appointments WHERE status != 'cancelled' ORDER BY date, time LIMIT 5000`,
  ).all<{ name: string; phone: string; email: string; date: string; time: string }>();
  return summarisePatients(results, clinicNow().date);
}
