import type { PatientSummary } from "../api/types";
import type { DateKey } from "../dates";

type Visit = { name: string; phone: string; email: string; date: DateKey; time: string };

/**
 * Patients are whoever has live appointments, grouped by phone number, or by
 * name when a staff booking has no phone. There is no separate patient file. `visits` must be in date and time order, so
 * that the first one from today onwards is the patient's next appointment.
 */
export function summarisePatients(visits: Visit[], today: DateKey): PatientSummary[] {
  const byPhone = new Map<string, PatientSummary>();
  for (const { name, phone, email, date, time } of visits) {
    const digits = phone.replace(/\D/g, "");
    const key = digits ? `tel:${digits}` : `name:${name.trim().toLowerCase()}`;
    const entry = byPhone.get(key) ?? { name, phone, email, visits: 0 };
    entry.visits += 1;
    if (!entry.next && date >= today) entry.next = { date, time };
    byPhone.set(key, entry);
  }
  return [...byPhone.values()].sort((a, b) => a.name.localeCompare(b.name));
}
