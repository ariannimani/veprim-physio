import type { IntegrationStatus, PendingBooking } from "../lib/api/types";
import { isEmail, isPassword } from "../lib/validation";
import { Failure, Router, failure, json, readBody, str, type Context, type Env } from "./http";
import { paymentProvider } from "./payments";
import { SESSION_COOKIE, SESSION_DAYS, assertSameOrigin, clientIp, randomToken, rateLimit, readCookie, sessionCookie, sha256, verifyPassword } from "./security";
import * as store from "./store";

/*
 * The booking API. It answers only /api/*; every page of the site is a
 * static file served without running this code.
 */
const router = new Router();
const staffOnly = { staffOnly: true };

// ── Public ────────────────────────────────────────────────────────────────

router.add("GET", "/api/services", (c) => store.listServices(c.env, true));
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
  return store.toAppointment(updated);
});

router.add("POST", "/api/bookings/:id/abandon", async (c) => {
  const row = await ownBooking(c);
  await store.abandon(c.env, row.id, row.token_hash!);
  return null;
});

// ── Staff session ─────────────────────────────────────────────────────────

router.add("POST", "/api/admin/sign-in", async (c) => {
  await rateLimit(c.env, `signin:${clientIp(c.request)}`, 5, 600);
  const email = str(c.body.email).trim().toLowerCase();
  const password = str(c.body.password, 200);
  if (!isEmail(email) || !isPassword(password)) throw new Failure("unauthorised");
  const staff = await c.env.DB.prepare("SELECT id, email, password_hash, salt, iterations FROM staff WHERE email = ?1").bind(email).first<{ id: number; email: string; password_hash: string; salt: string; iterations: number }>();
  if (!staff || !(await verifyPassword(password, staff))) {
    await store.audit(c.env, "system", `Hyrje e dështuar: ${email}`, `Failed sign-in: ${email}`);
    throw new Failure("unauthorised");
  }
  const token = randomToken();
  const now = Date.now();
  await c.env.DB.batch([
    c.env.DB.prepare("DELETE FROM sessions WHERE expires_at <= ?1").bind(now),
    c.env.DB.prepare("INSERT INTO sessions (token_hash, staff_id, expires_at) VALUES (?1, ?2, ?3)").bind(await sha256(token), staff.id, now + SESSION_DAYS * 86_400_000),
    c.env.DB.prepare("INSERT INTO audit_log (at, actor, text_sq, text_en) VALUES (?1, ?2, 'Hyrje në panel', 'Signed in to the dashboard')").bind(now, staff.email),
  ]);
  return json(null, { headers: { "set-cookie": sessionCookie(token, SESSION_DAYS * 86_400, c.url.protocol === "https:") } });
});

router.add("POST", "/api/admin/sign-out", async (c) => {
  const token = readCookie(c.request, SESSION_COOKIE);
  if (token) await c.env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?1").bind(await sha256(token)).run();
  return json(null, { headers: { "set-cookie": sessionCookie("", 0, c.url.protocol === "https:") } });
});

router.add("GET", "/api/admin/session", async (c) => ({ signedIn: (await currentStaff(c.request, c.env)) !== null }));

// ── Staff ─────────────────────────────────────────────────────────────────

const actor = (c: Context) => c.staff!.email;
const appointmentId = (c: Context) => store.idFromReference(c.params.id);

router.add("GET", "/api/admin/appointments", (c) => store.listAppointments(c.env, c.url.searchParams.get("from") ?? "", c.url.searchParams.get("to") ?? ""), staffOnly);
router.add("GET", "/api/admin/services", (c) => store.listServices(c.env, false), staffOnly);
router.add(
  "GET",
  "/api/admin/slots",
  (c) => {
    const ignore = c.url.searchParams.get("ignore");
    return store.getSlots(c.env, c.url.searchParams.get("service") ?? "", c.url.searchParams.get("date") ?? "", true, ignore ? store.idFromReference(ignore) : undefined);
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
      payment: c.body.payment,
      lang: "sq",
      tokenHash: null,
      actor: actor(c),
    });
    return store.toAppointment(row);
  },
  staffOnly,
);
router.add("POST", "/api/admin/appointments/:id/reschedule", async (c) => store.toAppointment(await store.reschedule(c.env, appointmentId(c), str(c.body.date), str(c.body.time), actor(c))), staffOnly);
router.add("POST", "/api/admin/appointments/:id/cancel", async (c) => store.toAppointment(await store.cancel(c.env, appointmentId(c), actor(c))), staffOnly);
router.add("POST", "/api/admin/appointments/:id/paid", async (c) => store.toAppointment(await store.setPayment(c.env, appointmentId(c), "clinic", "paid", actor(c), "u pagua në klinikë", "paid at clinic")), staffOnly);
router.add(
  "POST",
  "/api/admin/appointments/:id/refunded",
  async (c) => store.toAppointment(await store.setPayment(c.env, appointmentId(c), "refund_due", "refunded", actor(c), "u shënua si i rimbursuar", "marked as refunded")),
  staffOnly,
);
router.add("GET", "/api/admin/patients", (c) => store.listPatients(c.env), staffOnly);
router.add("PATCH", "/api/admin/services/:id", (c) => store.updateService(c.env, c.params.id, c.body, actor(c)), staffOnly);
router.add("PUT", "/api/admin/hours", async (c) => (await store.setHours(c.env, c.body.hours, actor(c)), null), staffOnly);
router.add("POST", "/api/admin/blocked", async (c) => (await store.addBlockedDate(c.env, str(c.body.date), str(c.body.reason), actor(c)), null), staffOnly);
router.add("DELETE", "/api/admin/blocked/:date", async (c) => (await store.removeBlockedDate(c.env, c.params.date, actor(c)), null), staffOnly);
router.add("GET", "/api/admin/audit", (c) => store.listAudit(c.env), staffOnly);
router.add(
  "GET",
  "/api/admin/integrations",
  // Reports what is really wired up. Calendar and email stay "not connected" until they are built and tested.
  async (c): Promise<IntegrationStatus[]> => [
    { id: "database", state: "connected" },
    { id: "auth", state: "connected" },
    { id: "calendar", state: "not_connected" },
    { id: "email", state: "not_connected" },
    { id: "payments", state: c.env.PAYMENT_PROVIDER === "mock" ? "mock" : "connected" },
  ],
  staffOnly,
);

async function currentStaff(request: Request, env: Env) {
  const token = readCookie(request, SESSION_COOKIE);
  if (!/^[0-9a-f]{64}$/.test(token)) return null;
  return env.DB.prepare("SELECT staff.id, staff.email FROM sessions JOIN staff ON staff.id = sessions.staff_id WHERE sessions.token_hash = ?1 AND sessions.expires_at > ?2")
    .bind(await sha256(token), Date.now())
    .first<{ id: number; email: string }>();
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    // Only /api/* is routed here (see wrangler.jsonc). Anything else is a static file.
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);

    try {
      const found = router.match(request.method, url.pathname);
      if (found === null) return failure("not_found");
      if (found === "method_not_allowed") return json({ error: "invalid" }, { status: 405 });

      assertSameOrigin(request, url);
      const staff = found.route.staffOnly ? await currentStaff(request, env) : null;
      if (found.route.staffOnly && !staff) return failure("unauthorised");

      const context: Context = { request, env, url, params: found.params, staff, body: await readBody(request) };
      const result = await found.route.handler(context);
      return result instanceof Response ? result : json(result);
    } catch (error) {
      if (error instanceof Failure) return failure(error.code);
      // The details go to the Worker's logs, never to the visitor.
      console.error("api error", url.pathname, error);
      return failure("network");
    }
  },
} satisfies ExportedHandler<Env>;
