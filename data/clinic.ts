import type { Locale } from "../lib/i18n";

type Localised = Record<Locale, string>;

/** Opening hours by ISO weekday (1 = Monday). `null` means closed. */
export const openingHours: Record<number, { open: string; close: string } | null> = {
  1: { open: "09:00", close: "19:00" },
  2: { open: "09:00", close: "19:00" },
  3: { open: "09:00", close: "19:00" },
  4: { open: "09:00", close: "19:00" },
  5: { open: "09:00", close: "19:00" },
  6: { open: "09:00", close: "14:00" },
  7: null,
};

/** The IANA name, spelled "Tirane" (not "Tirana"): browsers and the Worker reject any other spelling. */
export const clinicTimeZone = "Europe/Tirane";

/*
 * Contact details. The bracketed values are placeholders the clinic has not
 * supplied yet; they are shown as-is so nobody mistakes them for real data.
 */
export const contact = {
  street: "[Rruga dhe numri]",
  postcode: "30000",
  city: { sq: "Pejë, Kosovë", en: "Peja, Kosovo" } satisfies Localised,
  phone: "+383 [XX XXX XXX]",
  email: "info@[domeni].com",
};
