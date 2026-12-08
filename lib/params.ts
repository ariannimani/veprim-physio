import { notFound } from "next/navigation";
import { isLocale, type Locale } from "./i18n";

/** Reads the locale from a page's route params; an unknown locale is a 404. */
export async function localeFrom(params: Promise<{ lang: string }>): Promise<Locale> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return lang;
}
