"use client";

import { errorMessage, type ErrorProps } from "@/components/site/error-content";
import { useLocale } from "@/hooks/use-locale";
import { useLogError } from "@/hooks/use-log-error";
import { StatusBlock } from "@/components/site/status-screen";

// Shown inside the site layout, so the header and footer stay usable.
export default function SiteError({ error, retry }: ErrorProps) {
  useLogError(error);
  const lang = useLocale();
  return (
    <div className="mx-auto w-full max-w-[1200px] px-6 pt-[clamp(3rem,7vw,6.5rem)]">
      <StatusBlock message={errorMessage(lang, retry)} />
    </div>
  );
}
