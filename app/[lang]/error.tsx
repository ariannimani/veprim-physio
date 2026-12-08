"use client";

import { errorMessage, type ErrorProps } from "@/components/site/error-content";
import { useLocale } from "@/hooks/use-locale";
import { useLogError } from "@/hooks/use-log-error";
import { StatusScreen } from "@/components/site/status-screen";

// Catches errors anywhere below the language layout that a closer boundary
// (the site's or the dashboard's) did not catch.
export default function LocaleError({ error, retry }: ErrorProps) {
  useLogError(error);
  const lang = useLocale();
  return <StatusScreen messages={[errorMessage(lang, retry)]} />;
}
