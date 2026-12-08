import type { EmailKind } from "../../data/emails";
import type { Context } from "../http";
import * as store from "../store";
import type { AppointmentRow } from "../store/rows";
import { buildEmail } from "./message";
import { emailProvider } from "./provider";

/**
 * Emails the patient about their appointment, if they gave an address and a
 * provider is configured. It runs after the answer has been sent, so a slow
 * or failing email service never delays or breaks a booking; the outcome is
 * written to the audit log.
 */
export function notifyPatient(c: Context, kind: EmailKind, row: AppointmentRow) {
  const provider = emailProvider(c.env);
  if (!provider || !row.email) return;
  c.waitUntil(send(c, provider, kind, row));
}

async function send(c: Context, provider: NonNullable<ReturnType<typeof emailProvider>>, kind: EmailKind, row: AppointmentRow) {
  const reference = store.reference(row.id);
  const lang = row.lang === "en" ? "en" : "sq";
  try {
    const service = await store.getService(c.env, row.service_id);
    await provider.send(
      buildEmail({ kind, lang, to: row.email, name: row.name, reference, serviceName: service?.name[lang] ?? row.service_id, date: row.date, time: row.time, minutes: row.minutes, priceEur: row.price_eur, origin: c.url.origin }),
    );
    await store.audit(c.env, "system", `${reference}: emaili u dërgua (${kind}, ${provider.id})`, `${reference}: email sent (${kind}, ${provider.id})`);
  } catch (error) {
    console.error("email failed", reference, error);
    await store.audit(c.env, "system", `${reference}: emaili dështoi (${kind})`, `${reference}: email failed (${kind})`);
  }
}
