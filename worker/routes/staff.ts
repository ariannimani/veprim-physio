import type { IntegrationStatus } from "../../lib/api/types";
import { notifyPatient } from "../email/notify";
import { emailProvider } from "../email/provider";
import { Failure, str, type Context, type Router } from "../http";
import * as store from "../store";

const staffOnly = { staffOnly: true };
const actor = (c: Context) => c.staff!.email;
const appointmentId = (c: Context) => store.idFromReference(c.params.id);
const move = (c: Context) => ({ date: str(c.body.date), time: str(c.body.time), doctorId: c.body.doctorId });

/** Dashboard routes. The router refuses them without a valid staff session. */
export function staffRoutes(router: Router) {
  router.add("GET", "/api/admin/appointments", (c) => store.listAppointments(c.env, c.url.searchParams.get("from") ?? "", c.url.searchParams.get("to") ?? ""), staffOnly);
  router.add("GET", "/api/admin/services", (c) => store.listServices(c.env, false), staffOnly);
  router.add(
    "GET",
    "/api/admin/slots",
    (c) => {
      const ignore = c.url.searchParams.get("ignore");
      return store.getSlots(c.env, c.url.searchParams.get("service") ?? "", c.url.searchParams.get("date") ?? "", true, c.url.searchParams.get("doctor") ?? undefined, ignore ? store.idFromReference(ignore) : undefined);
    },
    staffOnly,
  );
  router.add(
    "POST",
    "/api/admin/appointments",
    async (c) => {
      const patient = (c.body.patient ?? {}) as Record<string, unknown>;
      if (c.body.payment !== "clinic" && c.body.payment !== "paid") throw new Failure("invalid");
      const { row } = await store.createAppointment(c.env, {
        serviceId: str(c.body.serviceId),
        date: str(c.body.date),
        time: str(c.body.time),
        patient: { name: str(patient.name), phone: str(patient.phone), email: str(patient.email) },
        source: "staff",
        doctorId: c.body.doctorId,
        payment: c.body.payment,
        lang: "sq",
        tokenHash: null,
        actor: actor(c),
      });
      notifyPatient(c, "confirmed", row);
      return store.toAppointment(row);
    },
    staffOnly,
  );
  router.add(
    "POST",
    "/api/admin/appointments/:id/reschedule",
    async (c) => {
      const row = await store.reschedule(c.env, appointmentId(c), move(c), actor(c));
      // A held, unpaid booking has not been confirmed to the patient yet, so there is nothing to correct.
      if (row.status === "confirmed") notifyPatient(c, "rescheduled", row);
      return store.toAppointment(row);
    },
    staffOnly,
  );
  router.add(
    "POST",
    "/api/admin/appointments/:id/cancel",
    async (c) => {
      const before = await store.getAppointmentRow(c.env, appointmentId(c));
      const row = await store.cancel(c.env, before.id, actor(c));
      // Only a confirmed appointment was ever announced; cancelling twice sends nothing.
      if (before.status === "confirmed") notifyPatient(c, "cancelled", row);
      return store.toAppointment(row);
    },
    staffOnly,
  );
  router.add(
    "POST",
    "/api/admin/appointments/:id/restore",
    async (c) => {
      const row = await store.restore(c.env, appointmentId(c), move(c), actor(c));
      notifyPatient(c, "confirmed", row);
      return store.toAppointment(row);
    },
    staffOnly,
  );
  router.add("POST", "/api/admin/appointments/:id/paid", async (c) => store.toAppointment(await store.setPayment(c.env, appointmentId(c), "clinic", "paid", actor(c), "u pagua në klinikë", "paid at clinic")), staffOnly);
  router.add(
    "POST",
    "/api/admin/appointments/:id/refunded",
    async (c) => store.toAppointment(await store.setPayment(c.env, appointmentId(c), "refund_due", "refunded", actor(c), "u shënua si i rimbursuar", "marked as refunded")),
    staffOnly,
  );
  router.add("GET", "/api/admin/patients", (c) => store.listPatients(c.env), staffOnly);
  router.add("POST", "/api/admin/services", (c) => store.createService(c.env, c.body, actor(c)), staffOnly);
  router.add("PUT", "/api/admin/services/:id", (c) => store.updateService(c.env, c.params.id, c.body, actor(c)), staffOnly);
  // The body is the image itself, already resized in the browser, not JSON.
  router.add("PUT", "/api/admin/services/:id/photo", (c) => store.setServicePhoto(c.env, c.params.id, c.request, actor(c)), { staffOnly: true, rawBody: true });
  router.add("DELETE", "/api/admin/services/:id/photo", (c) => store.removeServicePhoto(c.env, c.params.id, actor(c)), staffOnly);
  router.add("GET", "/api/admin/doctors", (c) => store.listDoctors(c.env), staffOnly);
  router.add("POST", "/api/admin/doctors", (c) => store.createDoctor(c.env, c.body, actor(c)), staffOnly);
  router.add("PUT", "/api/admin/doctors/:id", (c) => store.updateDoctor(c.env, c.params.id, c.body, actor(c)), staffOnly);
  router.add("POST", "/api/admin/doctors/:id/main", (c) => store.setMainDoctor(c.env, c.params.id, actor(c)), staffOnly);
  router.add("PUT", "/api/admin/hours", async (c) => (await store.setHours(c.env, c.body.hours, actor(c)), null), staffOnly);
  router.add("POST", "/api/admin/blocked", async (c) => (await store.addBlockedDate(c.env, str(c.body.date), str(c.body.reason), actor(c)), null), staffOnly);
  router.add("DELETE", "/api/admin/blocked/:date", async (c) => (await store.removeBlockedDate(c.env, c.params.date, actor(c)), null), staffOnly);
  router.add("GET", "/api/admin/audit", (c) => store.listAudit(c.env), staffOnly);
  router.add(
    "GET",
    "/api/admin/integrations",
    // Reports what is really wired up. Email counts as connected only when a sending provider is fully configured.
    async (c): Promise<IntegrationStatus[]> => [
      { id: "database", state: "connected" },
      { id: "auth", state: "connected" },
      { id: "calendar", state: "not_connected" },
      { id: "email", state: emailProvider(c.env)?.id === "resend" ? "connected" : "not_connected" },
      { id: "payments", state: c.env.PAYMENT_PROVIDER === "mock" ? "mock" : "connected" },
    ],
    staffOnly,
  );
}
