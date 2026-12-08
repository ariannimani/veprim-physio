import { summarisePatients } from "../../booking/patients";
import { computeSlots } from "../../booking/slots";
import { clinicNow, isDateKey, isTime } from "../../dates";
import { ApiError, type ClinicApi } from "../types";
import type { Doctor } from "../types";
import { addAppointment, assertNoClash, assertOpenAndFree, bookableDoctor, find, slotInput, strip, validBooking } from "./rules";
import { log, runStaff } from "./state";

type AppointmentsApi = Pick<
  ClinicApi,
  "listAppointments" | "getStaffSlots" | "createStaffBooking" | "reschedule" | "cancel" | "restore" | "markPaid" | "markRefunded" | "listPatients"
>;

/** What the audit log adds when an appointment moves to another doctor. */
const doctorNote = (from: string, to: Doctor) => (from === to.id ? { sq: "", en: "" } : { sq: `, te ${to.name}`, en: `, with ${to.name}` });

/** The staff diary: every operation here needs a signed-in session. */
export const appointmentsApi: AppointmentsApi = {
  listAppointments: ({ from, to }) => runStaff((state) => state.appointments.filter((a) => a.date >= from && a.date <= to).map(strip)),

  getStaffSlots: (serviceId, doctorId, date, ignoreId) =>
    runStaff((state) => {
      const current = ignoreId ? state.appointments.find((x) => x.id === ignoreId)?.doctorId : undefined;
      return computeSlots(slotInput(state, serviceId, bookableDoctor(state, doctorId, current).id, date, true, ignoreId));
    }),

  createStaffBooking: (input) =>
    runStaff((state) => {
      const service = state.services.find((s) => s.id === input.serviceId);
      if (!service || !validBooking(input, false)) throw new ApiError("invalid");
      const doctor = bookableDoctor(state, input.doctorId);
      assertOpenAndFree(slotInput(state, service.id, doctor.id, input.date, true), input.time);
      const appointment = addAppointment(state, service, doctor.id, input, { status: "confirmed", payment: input.payment, source: "staff" });
      const paid = input.payment === "paid";
      log(state, {
        sq: `${appointment.id}: u shtua nga stafi (${paid ? "paguar në klinikë" : "paguhet në klinikë"})`,
        en: `${appointment.id}: added by staff (${paid ? "paid at clinic" : "pay at clinic"})`,
      });
      return appointment;
    }),

  reschedule: (id, { date, time, doctorId }) =>
    runStaff((state) => {
      const appointment = find(state, id);
      if (appointment.status === "cancelled" || !isDateKey(date) || !isTime(time)) throw new ApiError("invalid");
      const doctor = bookableDoctor(state, doctorId, appointment.doctorId);
      const slot = slotInput(state, appointment.serviceId, doctor.id, date, true, id);
      // The appointment keeps the duration it was booked with.
      slot.minutes = appointment.minutes;
      assertOpenAndFree(slot, time);
      const note = doctorNote(appointment.doctorId, doctor);
      appointment.date = date;
      appointment.time = time;
      appointment.doctorId = doctor.id;
      log(state, { sq: `${id}: u shty në ${date} ${time}${note.sq}`, en: `${id}: rescheduled to ${date} ${time}${note.en}` });
      return strip(appointment);
    }),

  cancel: (id) =>
    runStaff((state) => {
      const appointment = find(state, id);
      if (appointment.status !== "cancelled") {
        appointment.status = "cancelled";
        appointment.payment = appointment.payment === "paid" ? "refund_due" : "none";
        log(state, { sq: `${id}: u anulua`, en: `${id}: cancelled` });
      }
      return strip(appointment);
    }),

  restore: (id, { date, time, doctorId }) =>
    runStaff((state) => {
      const appointment = find(state, id);
      if (appointment.status !== "cancelled" || !isDateKey(date) || !isTime(time)) throw new ApiError("invalid");
      const doctor = bookableDoctor(state, doctorId, appointment.doctorId);
      const note = doctorNote(appointment.doctorId, doctor);
      if (date === appointment.date && time === appointment.time && doctor.id === appointment.doctorId) {
        // Back to its own time: only a clash with another appointment stops it,
        // so a mistaken cancellation can be undone even after the time has passed.
        assertNoClash(state, appointment);
      } else {
        // To a new time: the same rules as rescheduling.
        const slot = slotInput(state, appointment.serviceId, doctor.id, date, true, id);
        slot.minutes = appointment.minutes;
        assertOpenAndFree(slot, time);
      }
      appointment.date = date;
      appointment.time = time;
      appointment.doctorId = doctor.id;
      appointment.status = "confirmed";
      // Money that was never refunded still counts; otherwise the patient pays at the clinic.
      appointment.payment = appointment.payment === "refund_due" ? "paid" : "clinic";
      log(state, { sq: `${id}: u rikthye në ${date} ${time}${note.sq}`, en: `${id}: restored to ${date} ${time}${note.en}` });
      return strip(appointment);
    }),

  markPaid: (id) =>
    runStaff((state) => {
      const appointment = find(state, id);
      if (appointment.payment !== "clinic" || appointment.status !== "confirmed") throw new ApiError("invalid");
      appointment.payment = "paid";
      log(state, { sq: `${id}: u pagua në klinikë`, en: `${id}: paid at clinic` });
      return strip(appointment);
    }),

  markRefunded: (id) =>
    runStaff((state) => {
      const appointment = find(state, id);
      if (appointment.payment !== "refund_due") throw new ApiError("invalid");
      appointment.payment = "refunded";
      log(state, { sq: `${id}: u shënua si i rimbursuar`, en: `${id}: marked as refunded` });
      return strip(appointment);
    }),

  listPatients: () =>
    runStaff((state) => {
      const live = state.appointments.filter((a) => a.status !== "cancelled").sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
      return summarisePatients(
        live.map((a) => ({ ...a.patient, date: a.date, time: a.time })),
        clinicNow().date,
      );
    }),
};
