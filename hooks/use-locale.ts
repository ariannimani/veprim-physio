import { useParams } from "next/navigation";
import { defaultLocale, isLocale, type Locale } from "@/lib/i18n";

/** The current language, read from the address (/sq/... or /en/...). Falls back to the default. */
export function useLocale(): Locale {
  const params = useParams<{ lang?: string }>();
  return params?.lang && isLocale(params.lang) ? params.lang : defaultLocale;
}
