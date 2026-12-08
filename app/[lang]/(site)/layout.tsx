import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { isLocale } from "@/lib/i18n";
import { notFound } from "next/navigation";

export default async function SiteLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  return (
    <>
      <SiteHeader lang={lang} />
      <main className="flex-1 pb-[clamp(4rem,9vw,7.5rem)]">{children}</main>
      <SiteFooter lang={lang} />
    </>
  );
}
