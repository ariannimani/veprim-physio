import type { Appointment, ServiceRecord } from "../../lib/api/types";
import { Failure } from "../http";

export const HOLD_MS = 10 * 60 * 1000;
export const BOOKING_WINDOW_DAYS = 60;

export type ServiceRow = {
  id: string;
  name_sq: string;
  name_en: string;
  summary_sq: string;
  summary_en: string;
  description_sq: string;
  description_en: string;
  photo: string | null;
  photo_alt_sq: string;
  photo_alt_en: string;
  tone: string;
  featured: number;
  /** The length a booking blocks: the staff's duration, or the default when `minutes_unset` is 1. */
  minutes: number;
  minutes_unset: number;
  price_eur: number;
  active: number;
};
export type HoursRow = { open: number; from_time: string; to_time: string };
export type AppointmentRow = {
  id: number;
  uid: string;
  service_id: string;
  doctor_id: number;
  date: string;
  time: string;
  minutes: number;
  price_eur: number;
  name: string;
  phone: string;
  email: string;
  status: Appointment["status"];
  payment: Appointment["payment"];
  source: Appointment["source"];
  lang: string;
  token_hash: string | null;
  hold_expires_at: number | null;
};

export const toService = (row: ServiceRow): ServiceRecord => ({
  id: row.id,
  name: { sq: row.name_sq, en: row.name_en },
  summary: { sq: row.summary_sq, en: row.summary_en },
  description: { sq: row.description_sq, en: row.description_en },
  photo: row.photo,
  photoAlt: { sq: row.photo_alt_sq, en: row.photo_alt_en },
  tone: row.tone === "teal" ? "teal" : "sand",
  featured: row.featured === 1,
  minutes: row.minutes_unset === 1 ? null : row.minutes,
  priceEur: row.price_eur,
  active: row.active === 1,
});

export const reference = (id: number) => `VT-${id}`;

/** "VT-1042" → 1042. Anything else is not an appointment. */
export function idFromReference(value: string) {
  const match = /^VT-(\d{1,12})$/.exec(value);
  if (!match) throw new Failure("not_found");
  return Number(match[1]);
}

export const toAppointment = (row: AppointmentRow): Appointment => ({
  id: reference(row.id),
  serviceId: row.service_id,
  doctorId: String(row.doctor_id),
  date: row.date,
  time: row.time,
  minutes: row.minutes,
  priceEur: row.price_eur,
  patient: { name: row.name, phone: row.phone, email: row.email },
  status: row.status,
  payment: row.payment,
  source: row.source,
  ...(row.status === "pending" && row.hold_expires_at ? { holdExpiresAt: row.hold_expires_at } : {}),
});
