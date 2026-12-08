import { useRef, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { Slot } from "@/lib/booking/slots";
import { isDateKey } from "@/lib/dates";
import type { AdminCopy } from "@/data/admin";

/** The free start times for a service on a date in one doctor's diary, as staff see them. */
export function useStaffSlots(ignoreAppointmentId?: string) {
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const request = useRef(0);

  async function load(serviceId: string, doctorId: string, date: string) {
    const current = ++request.current;
    setSlots(null);
    if (!isDateKey(date)) return;
    try {
      const result = await api.getStaffSlots(serviceId, doctorId, date, ignoreAppointmentId);
      if (current === request.current) setSlots(result);
    } catch {
      if (current === request.current) setSlots([]);
    }
  }
  return { slots, load };
}

/** The message for a failed save: the time was taken, the clinic is closed, or a general error. */
export function errorText(error: unknown, t: AdminCopy) {
  if (error instanceof ApiError) {
    if (error.code === "slot_taken") return t.eTaken;
    if (error.code === "closed") return t.eClosed;
  }
  return t.saveError;
}
