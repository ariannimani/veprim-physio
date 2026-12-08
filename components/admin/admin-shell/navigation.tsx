"use client";

import Link from "next/link";
import { cn } from "@/lib/cn";
import type { Locale } from "@/lib/i18n";
import type { AdminCopy, AdminSection } from "@/data/admin";

const sectionOrder: AdminSection[] = ["", "appointments", "patients", "services", "hours", "reports", "system"];

function SectionLink({ id, lang, label, current }: { id: AdminSection; lang: Locale; label: string; current: boolean }) {
  return (
    <Link
      href={`/${lang}/admin/${id ? `${id}/` : ""}`}
      aria-current={current ? "page" : undefined}
      className={cn(
        "flex min-h-11 flex-none items-center rounded-sm px-3.5 text-sm whitespace-nowrap text-on-brand no-underline hover:bg-brand-line md:text-[15px]",
        current ? "bg-brand-line font-extrabold" : "font-medium",
      )}
    >
      {label}
    </Link>
  );
}

/** The sidebar on wide screens, a scrolling tab bar on phones. */
export function AdminNav({ lang, t, section, onSignOut }: { lang: Locale; t: AdminCopy; section: AdminSection; onSignOut: () => void }) {
  return (
    <nav
      aria-label={t.nav}
      className="flex flex-none items-center gap-2.5 overflow-x-auto bg-brand px-3 py-2.5 text-on-brand max-md:sticky max-md:top-0 max-md:z-10 md:sticky md:top-0 md:h-dvh md:w-64 md:flex-col md:items-stretch md:gap-6 md:overflow-y-auto md:p-5"
    >
      <div className="flex flex-none items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- a small static SVG */}
        <img src="/brand/logo-mark-on-dark.svg" alt="" width={40} height={40} className="size-9 md:size-10" />
        <strong className="text-[15px] max-md:hidden">{t.panel}</strong>
      </div>
      <div className="flex flex-none gap-1 md:flex-col">
        {sectionOrder.map((id) => (
          <SectionLink key={id} id={id} lang={lang} label={t.sections[id]} current={id === section} />
        ))}
      </div>
      <button type="button" onClick={onSignOut} className="flex min-h-11 flex-none items-center rounded-sm px-3.5 text-left text-sm font-semibold whitespace-nowrap text-on-brand-muted hover:bg-brand-line md:mt-auto">
        {t.signOut}
      </button>
    </nav>
  );
}
