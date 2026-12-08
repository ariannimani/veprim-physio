import type { Metadata } from "next";
import Link from "next/link";
import { NoteRow, PageIntro, Section } from "@/components/site/section";
import { ServicesGrid } from "@/components/site/services-grid";
import { pageMetadata } from "@/lib/metadata";
import { localeFrom } from "@/lib/params";
import { servicesCopy } from "@/data/services-page";

export async function generateMetadata({ params }: PageProps<"/[lang]/services">): Promise<Metadata> {
  const lang = await localeFrom(params);
  return pageMetadata(lang, "/services/", servicesCopy[lang].eyebrow, servicesCopy[lang].intro);
}

export default async function ServicesPage({ params }: PageProps<"/[lang]/services">) {
  const lang = await localeFrom(params);
  const t = servicesCopy[lang];

  return (
    <>
      <PageIntro eyebrow={t.eyebrow} title={t.h1} lead={t.intro} />

      <Section className="pt-[clamp(2.5rem,5vw,4.5rem)]">
        <ServicesGrid lang={lang} labels={{ duration: t.duration, price: t.price, book: t.book, loading: t.loading }} />
      </Section>

      <Section className="pt-[clamp(2.5rem,5vw,4.5rem)]">
        <NoteRow
          notes={[
            { title: t.n1[0], body: t.n1[1] },
            { title: t.n2[0], body: t.n2[1] },
            {
              title: t.n3[0],
              body: (
                <>
                  {t.n3[1]}{" "}
                  <Link href={`/${lang}/legal/#cancellation`} className="font-semibold text-brand underline underline-offset-4">
                    {t.n3[2]}
                  </Link>
                </>
              ),
            },
          ]}
        />
      </Section>
    </>
  );
}
