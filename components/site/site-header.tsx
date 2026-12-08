"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { buttonClass } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { cn } from "@/lib/cn";
import { locales, type Locale } from "@/lib/i18n";
import { headerCopy } from "@/data/header";
import { useEscapeKey } from "@/hooks/use-escape-key";

function NavLink({ href, current, onClick, children }: { href: string; current: boolean; onClick: () => void; children: string }) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      onClick={onClick}
      className={cn(
        "rounded-pill px-3.5 py-3 text-[15px] text-ink no-underline transition-colors hover:bg-surface-tint max-nav:rounded-sm max-nav:py-3.5 max-nav:text-base",
        current ? "bg-surface-tint font-bold" : "font-medium",
      )}
    >
      {children}
    </Link>
  );
}

/** One language in the switch. `href` is the current page in that language. */
function LocaleLink({ locale, href, current, onClick }: { locale: Locale; href: string; current: boolean; onClick: () => void }) {
  return (
    <Link
      href={href}
      hrefLang={locale}
      aria-current={current ? "true" : undefined}
      onClick={onClick}
      className={cn(
        "flex min-h-10 min-w-12 items-center justify-center rounded-pill text-[13px] font-bold uppercase no-underline",
        current ? "bg-brand text-on-brand" : "text-ink",
      )}
    >
      {locale}
    </Link>
  );
}

export function SiteHeader({ lang }: { lang: Locale }) {
  const t = headerCopy[lang];
  const [open, setOpen] = useState(false);

  // "/sq/about/" → "about". The same path is reused for the language switch.
  const segments = (usePathname() ?? "").split("/").filter(Boolean).slice(1);
  const section = segments[0] ?? "";
  const rest = segments.length ? `${segments.join("/")}/` : "";


  const close = () => setOpen(false);
  useEscapeKey(open, close);

  return (
    <header
      data-menu-open={open ? "" : undefined}
      className="sticky top-0 z-20 border-b border-line bg-ground/95 backdrop-blur-md"
    >
      <div className="relative mx-auto flex max-w-[1200px] items-center gap-2 px-4 py-2.5 sm:px-6 nav:gap-6 nav:py-3.5">
        <Link href={`/${lang}/`} onClick={close} className="mr-auto flex min-h-12 items-center no-underline">
          <Logo className="max-nav:scale-90 max-nav:origin-left" />
        </Link>

        {/* On phones this is the overlay panel; from the nav breakpoint its children sit in the bar. */}
        <div
          id="site-menu"
          className={cn(
            "nav:contents",
            "max-nav:absolute max-nav:inset-x-0 max-nav:top-full max-nav:z-10 max-nav:flex max-nav:flex-col max-nav:gap-3 max-nav:border-b max-nav:border-line max-nav:bg-ground max-nav:px-4 max-nav:pt-2.5 sm:max-nav:px-6 max-nav:pb-5 max-nav:shadow-float",
            // The panel slides down and fades in, and back out. `invisible` keeps the closed menu away from the keyboard and screen readers.
            "max-nav:transition-[opacity,translate,visibility] max-nav:duration-200 max-nav:ease-out",
            open ? "max-nav:visible max-nav:translate-y-0 max-nav:opacity-100" : "max-nav:invisible max-nav:-translate-y-3 max-nav:opacity-0",
          )}
        >
          <nav aria-label={t.nav} className="flex gap-1 max-nav:flex-col max-nav:gap-0.5">
            {t.links.map(([slug, label]) => (
              <NavLink key={slug} href={slug ? `/${lang}/${slug}/` : `/${lang}/`} current={slug === section} onClick={close}>
                {label}
              </NavLink>
            ))}
          </nav>
          <div role="group" aria-label={t.language} className="flex gap-0.5 self-start rounded-pill bg-surface-tint p-1">
            {locales.map((locale) => (
              <LocaleLink key={locale} locale={locale} href={`/${locale}/${rest}`} current={locale === lang} onClick={close} />
            ))}
          </div>
          {/* On phones the booking button lives in the menu: next to the logo it made the bar wider than the screen. */}
          <Link href={`/${lang}/book/`} onClick={close} className={buttonClass({ className: "w-full nav:hidden" })}>
            {t.book}
          </Link>
        </div>

        <Link href={`/${lang}/book/`} onClick={close} className={buttonClass({ size: "sm", className: "min-h-12 px-6 max-nav:hidden" })}>
          {t.book}
        </Link>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="site-menu"
          aria-label={t.menu}
          className="flex size-[46px] flex-none items-center justify-center rounded-full border border-line-strong bg-surface text-ink nav:hidden"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d={open ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"} />
          </svg>
        </button>
      </div>

      {/* Dims the page under the open phone menu; a tap on it closes the menu. */}
      <div aria-hidden="true" onClick={close} className={cn("absolute inset-x-0 top-full h-dvh bg-ink/40 transition-[opacity,visibility] duration-200 nav:hidden", open ? "visible opacity-100" : "invisible opacity-0")} />
    </header>
  );
}
