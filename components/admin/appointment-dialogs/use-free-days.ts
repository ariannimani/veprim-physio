import { useRef, useState } from "react";
import { api, type Appointment, type Schedule } from "@/lib/api";
import { bookingMinutes } from "@/lib/booking/services";
import { computeSlots } from "@/lib/booking/slots";
import { addDays, addMonths, clinicNow, daysInMonth, isoWeekday, parseKey, toKey, type DateKey } from "@/lib/dates";
import { useAdmin } from "../context";

type Month = { key: string; schedule: Schedule; appointments: Appointment[] };

/** How many months ahead the first free day is looked for. */
const SEARCH_MONTHS = 3;

async function fetchMonth(anyDay: DateKey): Promise<Month> {
  const { year, month } = parseKey(anyDay);
  const from = toKey(year, month, 1);
  const [schedule, appointments] = await Promise.all([api.getSchedule(), api.listAppointments({ from, to: toKey(year, month, daysInMonth(year, month)) })]);
  return { key: from.slice(0, 7), schedule, appointments };
}

function hasFreeTime(month: Month, minutes: number, doctorId: string, date: DateKey, ignoreAppointmentId?: string) {
  // Only this doctor's appointments take their time; another doctor may see someone at the same hour.
  const busy = month.appointments.filter((a) => a.date === date && a.doctorId === doctorId && a.status !== "cancelled" && a.id !== ignoreAppointmentId);
  return computeSlots({
    date,
    minutes,
    hours: month.schedule.hours[isoWeekday(date) - 1],
    blocked: month.schedule.blocked.some((b) => b.date === date),
    busy,
    now: clinicNow(),
    leadMinutes: 0,
  }).some((slot) => slot.available);
}

/**
 * Which days of the calendar's month still have a free time for a service in
 * one doctor's diary, as staff see them. It loads the month's appointments when the calendar opens
 * or turns the page, and runs the same slot rules the server uses. Until a
 * month has loaded, or if loading fails, no day is disabled: the server
 * still checks every booking.
 */
export function useFreeDays(serviceId: string, doctorId: string, ignoreAppointmentId?: string) {
  const { services } = useAdmin();
  const [month, setMonth] = useState<Month | null>(null);
  const request = useRef(0);
  const minutesOf = (id: string) => {
    const service = services.find((s) => s.id === id);
    return service ? bookingMinutes(service) : undefined;
  };
  const minutes = minutesOf(serviceId);

  async function loadMonth(anyDay: DateKey) {
    const current = ++request.current;
    try {
      const loaded = await fetchMonth(anyDay);
      if (current === request.current) setMonth(loaded);
    } catch {
      // Leaves the days enabled; picking one shows its times, or none.
    }
  }

  function isDisabled(date: DateKey) {
    if (!month || !minutes || !date.startsWith(month.key)) return false;
    return !hasFreeTime(month, minutes, doctorId, date, ignoreAppointmentId);
  }

  /** The first day from `from` with a free time for the service and doctor, within a few months; null if none or it cannot be loaded. */
  async function firstFree(from: DateKey, forServiceId = serviceId, forDoctorId = doctorId): Promise<DateKey | null> {
    const length = minutesOf(forServiceId);
    if (!length) return null;
    try {
      for (let i = 0; i < SEARCH_MONTHS; i++) {
        const loaded = await fetchMonth(addMonths(from, i));
        const { year, month: m } = parseKey(`${loaded.key}-01`);
        const last = toKey(year, m, daysInMonth(year, m));
        for (let day = i === 0 ? from : `${loaded.key}-01`; day <= last; day = addDays(day, 1)) {
          if (hasFreeTime(loaded, length, forDoctorId, day, ignoreAppointmentId)) return day;
        }
      }
    } catch {
      // Falls back to the caller's default.
    }
    return null;
  }

  return { isDisabled, loadMonth, firstFree };
}
