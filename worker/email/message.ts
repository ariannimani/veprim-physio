import { clinicTimeZone, contact } from "../../data/clinic";
import { emailCopy, type EmailKind } from "../../data/emails";
import { formatLongDate } from "../../lib/dates";
import { formatEur, formatMinutes } from "../../lib/format";
import type { Locale } from "../../lib/i18n";

export type EmailDetails = {
  kind: EmailKind;
  lang: Locale;
  to: string;
  name: string;
  reference: string;
  serviceName: string;
  date: string;
  time: string;
  minutes: number;
  priceEur: number;
  /** The site's own address, for the link to the cancellation terms. */
  origin: string;
};

export type EmailMessage = { to: string; subject: string; text: string; html: string };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function htmlRow([label, value]: [string, string]) {
  return `<tr><td style="padding:4px 16px 4px 0;color:#3e5963">${escapeHtml(label)}</td><td style="padding:4px 0"><strong>${escapeHtml(value)}</strong></td></tr>`;
}

/** Builds one email in the patient's language, as plain text and as simple HTML. */
export function buildEmail(d: EmailDetails): EmailMessage {
  const t = emailCopy[d.lang];
  const greeting = t.greeting.replace("{name}", d.name);
  const rows: [string, string][] = [
    [t.labels.reference, d.reference],
    [t.labels.service, d.serviceName],
    [t.labels.date, formatLongDate(d.date, d.lang)],
    [t.labels.time, `${d.time} (${clinicTimeZone})`],
    [t.labels.duration, formatMinutes(d.minutes)],
    [t.labels.price, formatEur(d.priceEur, d.lang)],
    [t.labels.where, `${contact.street}, ${contact.postcode} ${contact.city[d.lang]}`],
    [t.labels.phone, contact.phone],
  ];
  const termsUrl = `${d.origin}/${d.lang}/legal/#cancellation`;
  const note = d.kind === "cancelled" ? t.refundNote : `${t.changeNote} ${termsUrl}`;
  const noteHtml = d.kind === "cancelled" ? escapeHtml(t.refundNote) : `${escapeHtml(t.changeNote)} <a href="${escapeHtml(termsUrl)}">${escapeHtml(termsUrl)}</a>`;

  return {
    to: d.to,
    subject: `${t.subject[d.kind]} · ${d.reference}`,
    text: [greeting, "", t.intro[d.kind], "", ...rows.map(([label, value]) => `${label}: ${value}`), "", note, "", t.signoff].join("\n"),
    html:
      `<div style="font-family:system-ui,sans-serif;font-size:16px;line-height:1.6;color:#06303d">` +
      `<p>${escapeHtml(greeting)}</p><p>${escapeHtml(t.intro[d.kind])}</p>` +
      `<table style="border-collapse:collapse">${rows.map(htmlRow).join("")}</table>` +
      `<p>${noteHtml}</p><p>${escapeHtml(t.signoff)}</p></div>`,
  };
}
