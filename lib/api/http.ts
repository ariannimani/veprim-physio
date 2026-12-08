import { ApiError, type ApiErrorCode, type ClinicApi } from "./types";

/*
 * The live client: every call goes to the booking API on this same site
 * (/api/*), which runs in a Cloudflare Worker backed by the D1 database.
 * The staff session lives in an HttpOnly cookie the browser sends by itself;
 * scripts on the page cannot read it.
 */

const known: ApiErrorCode[] = ["slot_taken", "closed", "invalid", "expired", "payment_declined", "unauthorised", "rate_limited", "not_found", "network"];

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  let response: Response;
  try {
    // A Blob (a photo) is sent as it is; anything else as JSON.
    const raw = body instanceof Blob;
    response = await fetch(`/api${path}`, {
      method,
      credentials: "same-origin",
      headers: body === undefined ? undefined : { "content-type": raw ? body.type : "application/json" },
      body: body === undefined ? undefined : raw ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("network");
  }
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const code = (data as { error?: ApiErrorCode } | null)?.error;
    throw new ApiError(code && known.includes(code) ? code : "network");
  }
  return data as T;
}

const query = (params: Record<string, string | undefined>) =>
  new URLSearchParams(Object.entries(params).filter((entry): entry is [string, string] => entry[1] !== undefined)).toString();

export const httpApi: ClinicApi = {
  mode: "live",

  listServices: () => call("GET", "/services"),
  getSchedule: () => call("GET", "/schedule"),
  getSlots: (service, date) => call("GET", `/slots?${query({ service, date })}`),
  createBooking: (input) => call("POST", "/bookings", input),
  completeMockPayment: (id, token, outcome) => call("POST", `/bookings/${id}/mock-payment`, { token, outcome }),
  abandonBooking: (id, token) => call("POST", `/bookings/${id}/abandon`, { token }),

  signIn: (email, password) => call("POST", "/admin/sign-in", { email, password }),
  signOut: () => call("POST", "/admin/sign-out", {}),
  isSignedIn: async () => (await call<{ signedIn: boolean }>("GET", "/admin/session")).signedIn,
  listAppointments: ({ from, to }) => call("GET", `/admin/appointments?${query({ from, to })}`),
  listAllServices: () => call("GET", "/admin/services"),
  getStaffSlots: (service, doctor, date, ignore) => call("GET", `/admin/slots?${query({ service, doctor, date, ignore })}`),
  createStaffBooking: (input) => call("POST", "/admin/appointments", input),
  reschedule: (id, move) => call("POST", `/admin/appointments/${id}/reschedule`, move),
  cancel: (id) => call("POST", `/admin/appointments/${id}/cancel`, {}),
  restore: (id, move) => call("POST", `/admin/appointments/${id}/restore`, move),
  markPaid: (id) => call("POST", `/admin/appointments/${id}/paid`, {}),
  markRefunded: (id) => call("POST", `/admin/appointments/${id}/refunded`, {}),
  listPatients: () => call("GET", "/admin/patients"),
  createService: (input) => call("POST", "/admin/services", input),
  updateService: (id, input) => call("PUT", `/admin/services/${id}`, input),
  uploadServicePhoto: (id, photo) => call("PUT", `/admin/services/${id}/photo`, photo),
  removeServicePhoto: (id) => call("DELETE", `/admin/services/${id}/photo`),
  listDoctors: () => call("GET", "/admin/doctors"),
  createDoctor: (input) => call("POST", "/admin/doctors", input),
  updateDoctor: (id, input) => call("PUT", `/admin/doctors/${id}`, input),
  setMainDoctor: (id) => call("POST", `/admin/doctors/${id}/main`, {}),
  setHours: (hours) => call("PUT", "/admin/hours", { hours }),
  addBlockedDate: (blocked) => call("POST", "/admin/blocked", blocked),
  removeBlockedDate: (date) => call("DELETE", `/admin/blocked/${date}`),
  listAudit: () => call("GET", "/admin/audit"),
  listIntegrations: () => call("GET", "/admin/integrations"),
};
