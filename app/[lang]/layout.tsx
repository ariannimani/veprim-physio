import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";
import { fontClasses } from "../fonts";
import "../globals.css";

export const metadata: Metadata = {
  // Makes share-preview image links absolute.
  metadataBase: new URL(siteUrl),
  title: {
    default: "Veprim Tigani Physiotherapy",
    template: "%s · Veprim Tigani Physiotherapy",
  },
  description: "Fizioterapi private në Pejë. Private physiotherapy in Peja, Kosovo.",
};

export const viewport: Viewport = {
  themeColor: "#f3f0ea",
};

// Every locale is built ahead of time; unknown locales are a 404, never a
// request-time render.
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  return (
    <html lang={lang} className={`${fontClasses} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
