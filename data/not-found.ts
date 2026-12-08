import type { Locale } from "@/lib/i18n";

/* The "page not found" message in each language. */
export const notFoundCopy: Record<Locale, { title: string; body: string; home: string; book: string }> = {
  sq: {
    title: "Faqja nuk u gjet",
    body: "Adresa mund të jetë ndryshuar ose faqja nuk ekziston më.",
    home: "Kthehu në fillim",
    book: "Rezervo termin",
  },
  en: {
    title: "Page not found",
    body: "The address may have changed, or the page no longer exists.",
    home: "Back to home",
    book: "Book an appointment",
  },
};
