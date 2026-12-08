import type { Metadata } from "next";
import { locales, type Locale } from "./i18n";

/**
 * Page metadata with the language alternates search engines need.
 * `path` is the part after the locale, e.g. "/services/".
 */
export function pageMetadata(lang: Locale, path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: `/${lang}${path}`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}${path}`])),
    },
    openGraph: { title, description, locale: lang === "sq" ? "sq_AL" : "en_GB", type: "website" },
  };
}
