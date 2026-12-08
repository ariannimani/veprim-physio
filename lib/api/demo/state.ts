import type { DayHours } from "../../booking/slots";
import type { DateKey } from "../../dates";
import { ApiError, type Appointment, type AuditEntry, type BlockedDate, type Doctor, type Localised, type ServiceRecord } from "../types";
import { seed } from "./seed";

// v3: doctors, and appointments carry their doctor. Older saved demos are left behind.
const STORAGE_KEY = "vt-demo-v3";
const SESSION_KEY = "vt-demo-staff";

export type StoredAppointment = Appointment & { token?: string };

export type State = {
  seededOn: DateKey;
  services: ServiceRecord[];
  doctors: Doctor[];
  hours: DayHours[];
  blocked: BlockedDate[];
  appointments: StoredAppointment[];
  audit: AuditEntry[];
  nextId: number;
  nextDoctorId: number;
};

/** Whether saved demo data has everything this version reads. */
function isCurrent(state: Partial<State>) {
  return (
    Array.isArray(state.services) &&
    Array.isArray(state.doctors) &&
    state.doctors.some((d) => d.main) &&
    state.doctors.every((d) => typeof d.color === "string") &&
    typeof state.nextDoctorId === "number" &&
    Array.isArray(state.appointments) &&
    state.appointments.every((a) => typeof a.doctorId === "string")
  );
}

function load(): State {
  if (typeof window === "undefined") return seed();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as State;
      // Saved by an older version of the demo (e.g. before doctors): start again rather than fail.
      if (isCurrent(saved)) return saved;
    }
  } catch {
    // Unreadable or blocked storage: fall through to a fresh seed.
  }
  const state = seed();
  save(state);
  return state;
}

function save(state: State) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage may be full or blocked (private mode). The demo then lasts for this page only.
  }
}

/** Gives a pending booking's slot back without any money having changed hands. */
export function release(appointment: StoredAppointment) {
  appointment.status = "cancelled";
  appointment.payment = "none";
}

/** Releases slots whose payment window has passed. The server does this on a schedule. */
function sweep(state: State) {
  const now = Date.now();
  for (const a of state.appointments) {
    if (a.status === "pending" && a.holdExpiresAt && a.holdExpiresAt <= now) release(a);
  }
}

export function log(state: State, text: Localised) {
  state.audit.unshift({ at: new Date().toISOString(), text });
  state.audit.length = Math.min(state.audit.length, 200);
}

export const latency = (ms = 220) => new Promise((resolve) => setTimeout(resolve, ms));

export const hasStaffSession = () => typeof window !== "undefined" && window.sessionStorage.getItem(SESSION_KEY) === "1";
export const startStaffSession = () => window.sessionStorage.setItem(SESSION_KEY, "1");
export const endStaffSession = () => window.sessionStorage.removeItem(SESSION_KEY);

/** Runs one request against the stored state and saves the result. */
export async function run<T>(work: (state: State) => T, options: { staff?: boolean } = {}): Promise<T> {
  await latency();
  if (options.staff && !hasStaffSession()) throw new ApiError("unauthorised");
  const state = load();
  sweep(state);
  const result = work(state);
  save(state);
  return result;
}

/** The same, for requests only signed-in staff may make. */
export const runStaff = <T>(work: (state: State) => T) => run(work, { staff: true });
