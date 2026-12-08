import type { DayHours } from "../../booking/slots";
import { bookingMinutes } from "../../booking/services";
import { openingHours } from "../../../data/clinic";
import { launchServices as defaultServices } from "../../../data/services";
import { addDays, clinicNow, isoWeekday } from "../../dates";
import { demoPatients } from "../../../data/demo";
import type { ServiceRecord } from "../types";
import type { State } from "./state";

/** The demo starts, like the real clinic, with one doctor: the main one. */
const MAIN_DOCTOR_ID = "1";

function hash(text: string) {
  let h = 7;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) % 9973;
  return h;
}

/** A believable diary around today: the same dates always get the same made-up appointments. */
function seedAppointments(today: string, services: ServiceRecord[]) {
  const appointments: State["appointments"] = [];
  let nextId = 1040;
  for (let offset = -35; offset <= 56; offset++) {
    const date = addDays(today, offset);
    const weekday = isoWeekday(date);
    if (weekday === 7) continue;
    const h = hash(date);
    const times = weekday === 6 ? ["09:00", "10:00", "11:00", "12:00"] : ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"];
    const count = 2 + (h % 3);
    for (let i = 0; i < count; i++) {
      const hh = hash(`${date}:${i}`);
      const service = services[hh % services.length];
      const cancelled = hh % 7 === 0;
      appointments.push({
        id: `VT-${nextId++}`,
        serviceId: service.id,
        doctorId: MAIN_DOCTOR_ID,
        date,
        time: times[(h + i * 3) % times.length],
        minutes: bookingMinutes(service),
        priceEur: service.priceEur,
        patient: demoPatients[(hh + i) % demoPatients.length],
        status: cancelled ? "cancelled" : "confirmed",
        payment: cancelled ? "refunded" : hh % 5 === 0 && offset >= 0 ? "clinic" : "paid",
        source: hh % 5 === 0 ? "staff" : "online",
      });
    }
  }
  return { appointments, nextId };
}

export function seed(): State {
  const today = clinicNow().date;
  const services: ServiceRecord[] = defaultServices.map((s) => ({ ...s }));
  const hours: DayHours[] = [1, 2, 3, 4, 5, 6, 7].map((day) => {
    const h = openingHours[day];
    return h ? { open: true, from: h.open, to: h.close } : { open: false, from: "09:00", to: "14:00" };
  });
  const { appointments, nextId } = seedAppointments(today, services);

  return {
    seededOn: today,
    services,
    doctors: [{ id: MAIN_DOCTOR_ID, name: "Veprim Tigani", main: true, active: true, color: "teal" }],
    hours,
    blocked: [
      { date: addDays(today, 12), reason: "Trajnim profesional" },
      { date: addDays(today, 24), reason: "Pushim" },
    ],
    appointments,
    audit: [],
    nextId,
    nextDoctorId: 2,
  };
}
