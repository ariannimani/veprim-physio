import { isBookable, overlaps } from "../../booking/slots";
import { clinicNow, isDateKey, isoWeekday, isTime, toMinutes, type DateKey } from "../../dates";
import { isEmail, isName, isPhone } from "../../validation";
import { ApiError, type Appointment, type Patient, type ServiceRecord } from "../types";
import type { State, StoredAppointment } from "./state";

export function strip(a: StoredAppointment): Appointment {
  // The token is the patient's secret; it never appears in what staff or anyone else reads.
  const copy = { ...a };
  delete copy.token;
  return copy;
}

function busyOn(state: State, date: DateKey, ignoreId?: string) {
  return state.appointments
    .filter((a) => a.date === date && a.status !== "cancelled" && a.id !== ignoreId)
    .map((a) => ({ time: a.time, minutes: a.minutes }));
}

export function slotInput(state: State, serviceId: string, date: DateKey, staff: boolean, ignoreId?: string) {
  const service = state.services.find((s) => s.id === serviceId);
  if (!service || !isDateKey(date)) throw new ApiError("invalid");
  return {
    date,
    minutes: service.minutes,
    hours: state.hours[isoWeekday(date) - 1],
    blocked: state.blocked.some((b) => b.date === date),
    busy: busyOn(state, date, ignoreId),
    now: clinicNow(),
    leadMinutes: staff ? 0 : undefined,
  };
}

/** Staff bookings: refuses a closed day (`closed`) or a start time that is no longer free (`slot_taken`). */
export function assertOpenAndFree(slot: ReturnType<typeof slotInput>, time: string) {
  if (!slot.hours?.open || slot.blocked) throw new ApiError("closed");
  if (!isBookable({ ...slot, time })) throw new ApiError("slot_taken");
}

/** Refuses (`slot_taken`) when another live appointment overlaps this one's time. The date may be in the past. */
export function assertNoClash(state: State, appointment: StoredAppointment) {
  const start = toMinutes(appointment.time);
  if (busyOn(state, appointment.date, appointment.id).some((other) => overlaps(start, appointment.minutes, toMinutes(other.time), other.minutes))) throw new ApiError("slot_taken");
}

/** Online bookings need an email and a phone; staff bookings may leave either empty. */
function validPatient(patient: Patient, contactRequired: boolean) {
  const emailOk = patient.email.trim() === "" ? !contactRequired : isEmail(patient.email);
  const phoneOk = patient.phone.trim() === "" ? !contactRequired : isPhone(patient.phone);
  return isName(patient.name) && phoneOk && emailOk;
}

type BookingDetails = { date: DateKey; time: string; patient: Patient };

export function validBooking(input: BookingDetails, contactRequired: boolean) {
  return isDateKey(input.date) && isTime(input.time) && validPatient(input.patient, contactRequired);
}

/** Adds an appointment for `service`, copying its duration and price as they are now. */
export function addAppointment<Extra extends Pick<StoredAppointment, "status" | "payment" | "source">>(state: State, service: ServiceRecord, input: BookingDetails, extra: Extra) {
  const appointment = {
    id: `VT-${state.nextId++}`,
    serviceId: service.id,
    date: input.date,
    time: input.time,
    minutes: service.minutes,
    priceEur: service.priceEur,
    patient: { name: input.patient.name.trim(), phone: input.patient.phone.trim(), email: input.patient.email.trim() },
    ...extra,
  };
  state.appointments.push(appointment);
  return appointment;
}

export function find(state: State, id: string) {
  const appointment = state.appointments.find((a) => a.id === id);
  if (!appointment) throw new ApiError("not_found");
  return appointment;
}
