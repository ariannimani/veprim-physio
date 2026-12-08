import type { DayHours, Slot } from "../booking/slots";
import type { DateKey } from "../dates";
import type { Locale } from "../i18n";

export type Localised = Record<Locale, string>;

/** The background colour of a service's card, seen around and behind its photo. */
export type ServiceTone = "sand" | "teal";

export type ServiceRecord = {
  id: string;
  name: Localised;
  /** One line, used on cards. */
  summary: Localised;
  /** Two sentences at most, used on the services page. Empty: the summary is shown instead. */
  description: Localised;
  /** The photo's address (a file under /photos/ or an upload under /api/photos/), or null for none. */
  photo: string | null;
  /** Describes the photo for screen readers. */
  photoAlt: Localised;
  tone: ServiceTone;
  /** Shown among the cards on the home page. */
  featured: boolean;
  minutes: number;
  priceEur: number;
  /** Inactive services stay on old appointments but cannot be booked. */
  active: boolean;
};

export type AppointmentStatus = "pending" | "confirmed" | "cancelled";

/**
 * pending: an online payment has been started but not verified.
 * clinic: confirmed by staff, to be paid at the clinic.
 * none: cancelled before any money changed hands.
 */
export type PaymentStatus = "pending" | "paid" | "clinic" | "refund_due" | "refunded" | "none";

export type Patient = { name: string; phone: string; email: string };

/** What staff can set on a service. */
/** What the service form saves. The photo is uploaded on its own (see `uploadServicePhoto`). */
export type ServiceInput = Omit<ServiceRecord, "id" | "photo">;

export type Appointment = {
  /** The booking reference shown to patients and staff, e.g. "VT-1042". */
  id: string;
  serviceId: string;
  date: DateKey;
  time: string;
  /** Duration and price are copied at booking time, so later price changes do not rewrite history. */
  minutes: number;
  priceEur: number;
  patient: Patient;
  status: AppointmentStatus;
  payment: PaymentStatus;
  source: "online" | "staff";
  /** For pending appointments: the slot is released after this time (ms since epoch). */
  holdExpiresAt?: number;
};

export type BlockedDate = { date: DateKey; reason: string };

export type Schedule = {
  /** Index 0 = Monday … 6 = Sunday. */
  hours: DayHours[];
  blocked: BlockedDate[];
  /** Patients can book from today up to and including this date. */
  bookableUntil: DateKey;
};

export type AuditEntry = { at: string; text: Localised };

export type IntegrationStatus = {
  id: "database" | "auth" | "calendar" | "email" | "payments";
  state: "connected" | "not_connected" | "mock";
};

export type PatientSummary = Patient & { visits: number; next?: { date: DateKey; time: string } };

export type BookingInput = {
  serviceId: string;
  date: DateKey;
  time: string;
  patient: Patient;
  lang: Locale;
};

export type StaffBookingInput = Omit<BookingInput, "lang"> & { payment: "clinic" | "paid" };

/** A booking that has been created and is waiting for payment. */
export type PendingBooking = {
  id: string;
  /** Proves to the server that this browser created the booking. */
  token: string;
  holdExpiresAt: number;
  amountEur: number;
  /**
   * `mock`: no payment provider is connected; the outcome is simulated.
   * `redirect`: send the patient to the bank's hosted payment page at `url`.
   */
  payment: { provider: "mock" } | { provider: "redirect"; url: string };
};

export type ApiErrorCode =
  | "slot_taken"
  | "closed"
  | "invalid"
  | "expired"
  | "payment_declined"
  | "unauthorised"
  | "rate_limited"
  | "not_found"
  | "network";

export class ApiError extends Error {
  constructor(public code: ApiErrorCode) {
    super(code);
    this.name = "ApiError";
  }
}

/**
 * Everything the site asks of the booking server.
 *
 * The browser never decides what is true: it sends requests and shows what
 * comes back. In particular an appointment is confirmed only when the server
 * says so after verifying payment itself.
 */
export type ClinicApi = {
  /** `demo` keeps data in this browser only. `live` talks to the booking server. */
  mode: "demo" | "live";

  // Public
  listServices(): Promise<ServiceRecord[]>;
  getSchedule(): Promise<Schedule>;
  getSlots(serviceId: string, date: DateKey): Promise<Slot[]>;
  createBooking(input: BookingInput): Promise<PendingBooking>;
  /** Only available while the mock payment provider is in use. */
  completeMockPayment(id: string, token: string, outcome: "success" | "declined"): Promise<Appointment>;
  /** Releases the held slot when the patient gives up before paying. */
  abandonBooking(id: string, token: string): Promise<void>;

  // Staff
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
  isSignedIn(): Promise<boolean>;
  listAppointments(range: { from: DateKey; to: DateKey }): Promise<Appointment[]>;
  listAllServices(): Promise<ServiceRecord[]>;
  getStaffSlots(serviceId: string, date: DateKey, ignoreAppointmentId?: string): Promise<Slot[]>;
  createStaffBooking(input: StaffBookingInput): Promise<Appointment>;
  reschedule(id: string, date: DateKey, time: string): Promise<Appointment>;
  cancel(id: string): Promise<Appointment>;
  /** Brings a cancelled appointment back, at its original time or a new one, if that time is free. */
  restore(id: string, date: DateKey, time: string): Promise<Appointment>;
  markPaid(id: string): Promise<Appointment>;
  markRefunded(id: string): Promise<Appointment>;
  listPatients(): Promise<PatientSummary[]>;
  createService(input: ServiceInput): Promise<ServiceRecord>;
  updateService(id: string, input: ServiceInput): Promise<ServiceRecord>;
  /** Replaces the service's photo with an image already resized in the browser (see `resizePhoto`). */
  uploadServicePhoto(id: string, photo: Blob): Promise<ServiceRecord>;
  removeServicePhoto(id: string): Promise<ServiceRecord>;
  setHours(hours: DayHours[]): Promise<void>;
  addBlockedDate(blocked: BlockedDate): Promise<void>;
  removeBlockedDate(date: DateKey): Promise<void>;
  listAudit(): Promise<AuditEntry[]>;
  listIntegrations(): Promise<IntegrationStatus[]>;
};
