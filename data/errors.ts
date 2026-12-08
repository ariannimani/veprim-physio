import type { Locale } from "@/lib/i18n";

export const errorCopy = {
  sq: {
    title: "Diçka shkoi keq",
    body: "Kjo faqe nuk u ngarkua siç duhet. Provoni përsëri. Nëse problemi vazhdon, na kontaktoni.",
    retry: "Provo përsëri",
    home: "Kthehu në fillim",
    dashboard: "Kthehu te kalendari",
  },
  en: {
    title: "Something went wrong",
    body: "This page did not load properly. Please try again. If the problem continues, contact us.",
    retry: "Try again",
    home: "Back to home",
    dashboard: "Back to the calendar",
  },
} satisfies Record<Locale, Record<string, string>>;
