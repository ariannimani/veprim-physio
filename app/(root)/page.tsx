import type { Metadata } from "next";
import { defaultLocale } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Veprim Tigani Physiotherapy",
  robots: { index: false },
};

/*
 * "/" has no content of its own: it sends visitors to the default language.
 * On Cloudflare, public/_redirects answers first with a proper 302. This page
 * covers local development and any host that ignores that file.
 */
export default function RootPage() {
  const target = `/${defaultLocale}/`;
  return (
    <>
      <meta httpEquiv="refresh" content={`0; url=${target}`} />
      <p>
        <a href={target}>Veprim Tigani Physiotherapy</a>
      </p>
    </>
  );
}
