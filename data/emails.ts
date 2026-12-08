import type { Locale } from "../lib/i18n";

export type EmailKind = "confirmed" | "rescheduled" | "cancelled";

type EmailCopy = {
  subject: Record<EmailKind, string>;
  intro: Record<EmailKind, string>;
  greeting: string;
  labels: { reference: string; service: string; date: string; time: string; duration: string; price: string; where: string; phone: string };
  /** Shown on confirmations and changes, with a link to the cancellation policy. */
  changeNote: string;
  /** Shown on cancellations of an appointment that was paid online. */
  refundNote: string;
  signoff: string;
};

/* The text of the emails patients receive. `{name}` is replaced with the patient's name. */
export const emailCopy: Record<Locale, EmailCopy> = {
  sq: {
    subject: {
      confirmed: "Termini juaj është konfirmuar",
      rescheduled: "Termini juaj është ndryshuar",
      cancelled: "Termini juaj është anuluar",
    },
    intro: {
      confirmed: "Termini juaj është konfirmuar. Ja të dhënat:",
      rescheduled: "Termini juaj ka datë ose orë të re. Ja të dhënat e reja:",
      cancelled: "Termini i mëposhtëm është anuluar:",
    },
    greeting: "Përshëndetje {name},",
    labels: { reference: "Referenca", service: "Shërbimi", date: "Data", time: "Ora", duration: "Kohëzgjatja", price: "Çmimi", where: "Adresa", phone: "Telefoni" },
    changeNote: "Nëse duhet ta ndryshoni ose anuloni terminin, na telefononi. Kushtet e anulimit:",
    refundNote: "Nëse keni paguar online, klinika do t'ju kontaktojë për rimbursimin.",
    signoff: "Veprim Tigani Physiotherapy",
  },
  en: {
    subject: {
      confirmed: "Your appointment is confirmed",
      rescheduled: "Your appointment has changed",
      cancelled: "Your appointment is cancelled",
    },
    intro: {
      confirmed: "Your appointment is confirmed. Here are the details:",
      rescheduled: "Your appointment has a new date or time. Here are the new details:",
      cancelled: "The appointment below has been cancelled:",
    },
    greeting: "Hello {name},",
    labels: { reference: "Reference", service: "Service", date: "Date", time: "Time", duration: "Duration", price: "Price", where: "Address", phone: "Phone" },
    changeNote: "If you need to change or cancel the appointment, please call us. Cancellation terms:",
    refundNote: "If you paid online, the clinic will contact you about the refund.",
    signoff: "Veprim Tigani Physiotherapy",
  },
};
