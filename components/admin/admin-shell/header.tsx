"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { clinicTimeZone } from "@/data/clinic";
import { PlusIcon } from "../parts";
import { cn } from "@/lib/cn";
import { clinicNow, formatLongDate } from "@/lib/dates";
import { locales, type Locale } from "@/lib/i18n";
import type { AdminCopy, AdminSection } from "@/data/admin";

function LanguageLink({ locale, path, current }: { locale: Locale; path: string; current: boolean }) {
  return (
    <Link
      href={`/${locale}/${path}/`}
      hrefLang={locale}
      aria-current={current ? "true" : undefined}
      className={cn("flex min-h-10 min-w-12 items-center justify-center rounded-pill text-[13px] font-bold uppercase no-underline", current ? "bg-brand text-on-brand" : "text-ink")}
    >
      {locale}
    </Link>
  );
}

/** "Add appointment" belongs with the diary: the calendar ("") and the appointments list. */
const addAppointmentOn: AdminSection[] = ["", "appointments"];

/** The page title, the "add appointment" button and the language switch. `path` is the current path without its language. */
export function AdminHeader({ lang, t, section, path, onAdd }: { lang: Locale; t: AdminCopy; section: AdminSection; path: string; onAdd: () => void }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-line px-4 py-4 sm:px-8 sm:py-5">
      <div className="flex flex-col gap-1">
        <h1 className="type-heading-md">{t.sections[section] ?? t.panel}</h1>
        <span className="text-[13px] text-ink-muted">
          {formatLongDate(clinicNow().date, lang)} · {clinicTimeZone}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {addAppointmentOn.includes(section) ? (
          <Button size="sm" onClick={onAdd}>
            <PlusIcon />
            {t.addAppt}
          </Button>
        ) : null}
        {api.mode === "demo" ? <Badge tone="pending">{t.demo}</Badge> : null}
        <div role="group" aria-label={t.language} className="flex gap-0.5 rounded-pill bg-surface-tint p-1">
          {locales.map((locale) => (
            <LanguageLink key={locale} locale={locale} path={path} current={locale === lang} />
          ))}
        </div>
      </div>
    </header>
  );
}
