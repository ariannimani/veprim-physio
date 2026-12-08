"use client";

import { errorMessage, type ErrorProps } from "@/components/site/error-content";
import { useLocale } from "@/hooks/use-locale";
import { useLogError } from "@/hooks/use-log-error";
import { StatusBlock } from "@/components/site/status-screen";

// Shown inside the dashboard shell, so the section menu stays usable.
export default function AdminError({ error, retry }: ErrorProps) {
  useLogError(error);
  const lang = useLocale();
  return (
    <div className="p-6 sm:p-10">
      <StatusBlock message={errorMessage(lang, retry, "admin")} />
    </div>
  );
}
