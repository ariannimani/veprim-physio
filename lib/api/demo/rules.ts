import { isBookable } from "../../booking/slots";
import { clinicNow, isDateKey, isoWeekday, isTime, type DateKey } from "../../dates";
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

function validPatient(patient: Patient, emailRequired: boolean) {
  const emailOk = patient.email.trim() === "" ? !emailRequired : isEmail(patient.email);
  return isName(patient.name) && isPhone(patient.phone) && emailOk;
}

type BookingDetails = { date: DateKey; time: string; patient: Patient };

export function validBooking(input: BookingDetails, emailRequired: boolean) {
  return isDateKey(input.date) && isTime(input.time) && validPatient(input.patient, emailRequired);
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
