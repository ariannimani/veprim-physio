"use client";

import Link from "next/link";
import { useState } from "react";
import type { AdminCopy, AdminSection } from "@/data/admin";
import { useEscapeKey } from "@/hooks/use-escape-key";
import { cn } from "@/lib/cn";
import type { Locale } from "@/lib/i18n";

const sectionOrder: AdminSection[] = ["", "appointments", "patients", "services", "doctors", "hours", "reports", "system"];

const item = "flex min-h-11 flex-none items-center rounded-sm px-3.5 text-[15px] text-on-brand no-underline hover:bg-brand-line";

function SectionLink({ id, lang, label, current, onClick }: { id: AdminSection; lang: Locale; label: string; current: boolean; onClick: () => void }) {
  return (
    <Link href={`/${lang}/admin/${id ? `${id}/` : ""}`} aria-current={current ? "page" : undefined} onClick={onClick} className={cn(item, current ? "bg-brand-line font-extrabold" : "font-medium")}>
      {label}
    </Link>
  );
}

/** Set apart from the section links: outlined, with an icon, at the foot of the menu. */
function SignOutButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-11 flex-none items-center justify-center gap-2.5 rounded-sm border border-brand-line px-3.5 text-[15px] font-semibold text-on-brand transition-colors hover:bg-brand-line max-md:mt-3 md:mt-auto"
    >
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 21H6a2 2 0 01-2-2V5a2 2 0 012-2h3M16 17l5-5-5-5M21 12H9" />
      </svg>
      {label}
    </button>
  );
}

function BurgerButton({ open, label, onClick }: { open: boolean; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-expanded={open} aria-controls="admin-menu" aria-label={label} className="ml-auto flex size-11 flex-none items-center justify-center rounded-full text-on-brand hover:bg-brand-line md:hidden">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <path d={open ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"} />
      </svg>
    </button>
  );
}

/** The sidebar on wide screens. On phones: a top bar whose burger button opens the same links as a panel over the page. */
export function AdminNav({ lang, t, section, onSignOut }: { lang: Locale; t: AdminCopy; section: AdminSection; onSignOut: () => void }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  useEscapeKey(open, close);

  return (
    <nav
      aria-label={t.nav}
      data-menu-open={open ? "" : undefined}
      className="flex flex-none items-center gap-3 bg-brand px-4 py-2.5 text-on-brand max-md:sticky max-md:top-0 max-md:z-20 md:sticky md:top-0 md:h-dvh md:w-64 md:flex-col md:items-stretch md:gap-6 md:overflow-y-auto md:p-5"
    >
      <div className="flex flex-none items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- a small static SVG */}
        <img src="/brand/logo-mark-on-dark.svg" alt="" width={40} height={40} className="size-9 md:size-10" />
        <strong className="text-[15px]">{t.panel}</strong>
      </div>
      <BurgerButton open={open} label={t.nav} onClick={() => setOpen((value) => !value)} />

      {/* On phones this is the panel under the bar; from md its children sit in the sidebar. */}
      <div
        id="admin-menu"
        className={cn(
          "flex flex-col gap-1 md:contents",
          "max-md:absolute max-md:inset-x-0 max-md:top-full max-md:max-h-[calc(100dvh-4rem)] max-md:overflow-y-auto max-md:bg-brand max-md:px-3 max-md:pt-1 max-md:pb-4 max-md:shadow-float",
          // Slides down and fades, like the site menu. `invisible` keeps the closed panel away from the keyboard and screen readers.
          "max-md:transition-[opacity,translate,visibility] max-md:duration-200 max-md:ease-out",
          open ? "max-md:visible max-md:translate-y-0 max-md:opacity-100" : "max-md:invisible max-md:-translate-y-3 max-md:opacity-0",
        )}
      >
        <div className="flex flex-none flex-col gap-1">
          {sectionOrder.map((id) => (
            <SectionLink key={id} id={id} lang={lang} label={t.sections[id]} current={id === section} onClick={close} />
          ))}
        </div>
        <SignOutButton label={t.signOut} onClick={onSignOut} />
      </div>

      {/* Dims the page under the open phone menu; a tap on it closes the menu. */}
      <div aria-hidden="true" onClick={close} className={cn("absolute inset-x-0 top-full -z-10 h-dvh bg-ink/40 transition-[opacity,visibility] duration-200 md:hidden", open ? "visible opacity-100" : "invisible opacity-0")} />
    </nav>
  );
}
