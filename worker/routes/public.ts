import type { PendingBooking } from "../../lib/api/types";
import { notifyPatient } from "../email/notify";
import { Failure, str, type Context, type Router } from "../http";
import { paymentProvider } from "../payments";
import { clientIp, randomToken, rateLimit, sha256 } from "../security";
import * as store from "../store";

/** Routes anyone may call: services, availability and the patient's own booking. */
export function publicRoutes(router: Router) {
  router.add("GET", "/api/services", (c) => store.listServices(c.env, true));
  // Photos uploaded in the dashboard: /api/photos/services/<service>/<file>.
  router.add("GET", "/api/photos/services/:service/:file", (c) => store.servePhoto(c.env, `services/${c.params.service}/${c.params.file}`));
  router.add("GET", "/api/schedule", (c) => store.getSchedule(c.env));
  router.add("GET", "/api/slots", (c) => store.getSlots(c.env, c.url.searchParams.get("service") ?? "", c.url.searchParams.get("date") ?? "", false));

  router.add("POST", "/api/bookings", async (c): Promise<PendingBooking> => {
    // A person books once or twice; ten attempts in ten minutes from one address is not a person.
    await rateLimit(c.env, `book:${clientIp(c.request)}`, 10, 600);
    const patient = (c.body.patient ?? {}) as Record<string, unknown>;
    const token = randomToken();
    const { row, service } = await store.createAppointment(c.env, {
      serviceId: str(c.body.serviceId),
      date: str(c.body.date),
      time: str(c.body.time),
      patient: { name: str(patient.name), phone: str(patient.phone), email: str(patient.email) },
      source: "online",
      payment: "pending",
      lang: str(c.body.lang),
      tokenHash: await sha256(token),
      actor: "patient",
    });
    const payment = await paymentProvider(c.env).start({ reference: store.reference(row.id), amountEur: service.priceEur, lang: str(c.body.lang), origin: c.url.origin });
    return { id: store.reference(row.id), token, holdExpiresAt: row.hold_expires_at!, amountEur: service.priceEur, payment };
  });

  /** Finds a booking by reference and proves the caller created it. */
  async function ownBooking(c: Context) {
    const id = store.idFromReference(c.params.id);
    const row = await store.getAppointmentRow(c.env, id);
    if (!row.token_hash || row.token_hash !== (await sha256(str(c.body.token)))) throw new Failure("not_found");
    return row;
  }

  // Exists only while the mock provider is selected. A real provider confirms
  // through its own verified notification route instead.
  router.add("POST", "/api/bookings/:id/mock-payment", async (c) => {
    if (c.env.PAYMENT_PROVIDER !== "mock") throw new Failure("not_found");
    const row = await ownBooking(c);
    if (row.status === "confirmed") return store.toAppointment(row);
    if (row.status !== "pending" || (row.hold_expires_at ?? 0) <= Date.now()) throw new Failure("expired");
    const succeeded = c.body.outcome === "success";
    const updated = await store.recordPayment(c.env, { appointmentId: row.id, provider: "mock", providerRef: `mock-${row.uid}-${succeeded ? "ok" : Date.now()}`, succeeded });
    if (!succeeded) throw new Failure("payment_declined");
    notifyPatient(c, "confirmed", updated);
    return store.toAppointment(updated);
  });

  router.add("POST", "/api/bookings/:id/abandon", async (c) => {
    const row = await ownBooking(c);
    await store.abandon(c.env, row.id, row.token_hash!);
    return null;
  });
}
