import type { Locale } from "./i18n";

/** Prices are whole euros: "25 €" in Albanian, "€25" in English. */
export function formatEur(amount: number, lang: Locale) {
  return lang === "sq" ? `${amount} €` : `€${amount}`;
}

export function formatMinutes(minutes: number) {
  return `${minutes} min`;
}
