"use client";

import { Button, buttonClass } from "@/components/ui/button";
import type { Locale } from "@/lib/i18n";
import type { StatusMessage } from "./status-screen";
import { errorCopy } from "@/data/errors";

type ErrorProps = { error: unknown; retry: () => void };

/** The error message for one language, with "try again" and a way out. */
export function errorMessage(lang: Locale, retry: () => void, area: "site" | "admin" = "site"): StatusMessage {
  const t = errorCopy[lang];
  return {
    lang,
    title: t.title,
    body: t.body,
    actions: (
      <>
        <Button onClick={() => retry()}>{t.retry}</Button>
        {/* A plain link on purpose: a full page load clears whatever state caused the error. */}
        <a href={area === "admin" ? `/${lang}/admin/` : `/${lang}/`} className={buttonClass({ variant: "secondary" })}>
          {area === "admin" ? t.dashboard : t.home}
        </a>
      </>
    ),
  };
}

export type { ErrorProps };
