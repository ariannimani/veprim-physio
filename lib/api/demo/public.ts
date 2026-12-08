import { computeSlots, isBookable } from "../../booking/slots";
import { addDays, clinicNow } from "../../dates";
import { ApiError, type ClinicApi } from "../types";
import { addAppointment, find, slotInput, strip, validBooking } from "./rules";
import { log, release, run } from "./state";

const HOLD_MS = 10 * 60 * 1000;
const BOOKING_WINDOW_DAYS = 60;

type PublicApi = Pick<ClinicApi, "listServices" | "getSchedule" | "getSlots" | "createBooking" | "completeMockPayment" | "abandonBooking">;

/** What a patient can do without signing in: look at availability, book, pay (mock), give up. */
export const publicApi: PublicApi = {
  listServices: () => run((state) => state.services.filter((s) => s.active)),

  getSchedule: () =>
    run((state) => ({
      hours: state.hours,
      blocked: state.blocked,
      bookableUntil: addDays(clinicNow().date, BOOKING_WINDOW_DAYS),
    })),

  getSlots: (serviceId, date) => run((state) => computeSlots(slotInput(state, serviceId, date, false))),

  createBooking: (input) =>
    run((state) => {
      const service = state.services.find((s) => s.id === input.serviceId && s.active);
      if (!service || !validBooking(input, true)) throw new ApiError("invalid");
      if (input.date > addDays(clinicNow().date, BOOKING_WINDOW_DAYS)) throw new ApiError("closed");
      if (!isBookable({ ...slotInput(state, service.id, input.date, false), time: input.time })) throw new ApiError("slot_taken");

      const token = crypto.randomUUID();
      const { id, holdExpiresAt } = addAppointment(state, service, input, {
        status: "pending",
        payment: "pending",
        source: "online",
        holdExpiresAt: Date.now() + HOLD_MS,
        token,
      });
      log(state, { sq: `${id}: rezervim online, në pritje të pagesës`, en: `${id}: online booking, pending payment` });
      return { id, token, holdExpiresAt, amountEur: service.priceEur, payment: { provider: "mock" } };
    }),

  completeMockPayment: (id, token, outcome) =>
    run((state) => {
      const appointment = find(state, id);
      if (appointment.token !== token) throw new ApiError("not_found");
      // Asking twice gives the same answer: a confirmed booking stays confirmed.
      if (appointment.status === "confirmed") return strip(appointment);
      if (appointment.status !== "pending") throw new ApiError("expired");
      if (outcome === "declined") {
        log(state, { sq: `${id}: pagesa u refuzua (demo)`, en: `${id}: payment declined (mock)` });
        throw new ApiError("payment_declined");
      }
      appointment.status = "confirmed";
      appointment.payment = "paid";
      delete appointment.holdExpiresAt;
      log(state, { sq: `${id}: pagesa u verifikua (demo), termini u konfirmua`, en: `${id}: payment verified (mock), appointment confirmed` });
      return strip(appointment);
    }),

  abandonBooking: (id, token) =>
    run((state) => {
      const appointment = state.appointments.find((a) => a.id === id && a.token === token);
      if (appointment?.status === "pending") release(appointment);
    }),
};
