import type { Metadata } from "next";
import { PolicyNavLink, PolicySection } from "@/components/site/policy";
import { Eyebrow } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { pageMetadata } from "@/lib/metadata";
import { localeFrom } from "@/lib/params";
import { legalCopy } from "@/data/legal";

export async function generateMetadata({ params }: PageProps<"/[lang]/legal">): Promise<Metadata> {
  const lang = await localeFrom(params);
  // A draft must not be indexed. Remove `robots` once a lawyer has approved the text.
  return { ...pageMetadata(lang, "/legal/", legalCopy[lang].h1, legalCopy[lang].h1), robots: { index: false } };
}

export default async function LegalPage({ params }: PageProps<"/[lang]/legal">) {
  const lang = await localeFrom(params);
  const t = legalCopy[lang];

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-10 px-6 pt-[clamp(3rem,7vw,6.5rem)]">
      <header className="flex animate-rise flex-col gap-5">
        <Eyebrow>{t.eyebrow}</Eyebrow>
        <h1 className="type-display-lg">{t.h1}</h1>
        <Notice tone="demo" className="max-w-160">
          {t.draft}
        </Notice>
      </header>

      <div className="flex flex-wrap items-start gap-[clamp(1.5rem,5vw,4.5rem)]">
        <nav aria-label={t.toc} className="top-28 flex flex-[0_1_240px] flex-col gap-1 md:sticky">
          {t.docs.map((doc) => (
            <PolicyNavLink key={doc.id} policy={doc} />
          ))}
        </nav>

        <div className="flex flex-[1_1_480px] flex-col gap-5">
          {t.docs.map((doc) => (
            <PolicySection key={doc.id} policy={doc} updated={t.updated} />
          ))}
        </div>
      </div>
    </div>
  );
}
