import type { Metadata, Viewport } from "next";
import { StatusScreen, type StatusMessage } from "@/components/site/status-screen";
import { ButtonLink } from "@/components/ui/button";
import { notFoundCopy } from "@/data/not-found";
import { locales, type Locale } from "@/lib/i18n";
import { fontClasses } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Faqja nuk u gjet · Veprim Tigani Physiotherapy",
  robots: { index: false },
};

export const viewport: Viewport = {
  themeColor: "#f3f0ea",
};

/*
 * The 404 page for every address that matches no route. Static export writes
 * it to out/404.html, and Cloudflare serves that file (with a 404 status) for
 * any unknown path, without running the Worker.
 *
 * One file answers for every path, so the language cannot be chosen at build
 * time. Both messages are in the HTML; a small script that runs before the
 * first paint reads the address (/en/... or anything else) and the style
 * rule below hides the other language. Without JavaScript, Albanian shows.
 */
const pickLanguage = `if(location.pathname.startsWith("/en/")||location.pathname==="/en"){document.documentElement.lang="en";document.title="Page not found · Veprim Tigani Physiotherapy"}`;
const hideOtherLanguage = `html[lang="en"] [data-status-lang="sq"],html:not([lang="en"]) [data-status-lang="en"]{display:none}`;

function notFoundMessage(lang: Locale): StatusMessage {
  const t = notFoundCopy[lang];
  return {
    lang,
    title: t.title,
    body: t.body,
    actions: (
      <>
        <ButtonLink href={`/${lang}/`}>{t.home}</ButtonLink>
        <ButtonLink href={`/${lang}/book/`} variant="secondary">
          {t.book}
        </ButtonLink>
      </>
    ),
  };
}

export default function GlobalNotFound() {
  return (
    <html lang="sq" className={`${fontClasses} h-full antialiased`} suppressHydrationWarning>
      <body>
        <style>{hideOtherLanguage}</style>
        <script dangerouslySetInnerHTML={{ __html: pickLanguage }} />
        <StatusScreen code="404" oneLanguage messages={locales.map(notFoundMessage)} />
      </body>
    </html>
  );
}
