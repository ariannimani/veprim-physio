import type { Metadata } from "next";
import { locales, type Locale } from "./i18n";

/** The picture shown when a page is shared on WhatsApp, Facebook, Viber and similar. */
const shareImage = { url: "/brand/share.png", width: 1200, height: 630, alt: "Veprim Tigani Physiotherapy, Pejë" };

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
    openGraph: { title, description, locale: lang === "sq" ? "sq_AL" : "en_GB", type: "website", images: [shareImage] },
    twitter: { card: "summary_large_image", title, description, images: [shareImage.url] },
  };
}
