import type { Metadata } from "next";
import { PhysioProfile } from "@/components/site/about/physio-profile";
import { ValueCard } from "@/components/site/about/value-card";
import { CtaBand } from "@/components/site/cta-band";
import { BodyText, PageIntro, Section, SectionHeading } from "@/components/site/section";
import { ButtonLink } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { pageMetadata } from "@/lib/metadata";
import { localeFrom } from "@/lib/params";
import { aboutCopy } from "@/data/about";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const lang = await localeFrom(params);
  return pageMetadata(lang, "/about/", aboutCopy[lang].eyebrow, aboutCopy[lang].intro);
}

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const lang = await localeFrom(params);
  const t = aboutCopy[lang];

  return (
    <>
      <PageIntro eyebrow={t.eyebrow} title={t.h1} lead={t.intro} />

      <Section className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-5 pt-[clamp(2.5rem,5vw,4.5rem)] md:grid-cols-[2fr_1fr]">
        <Photo alt={t.ph1} src="/photos/room.jpg" className="min-h-[clamp(280px,36vw,480px)]" />
        <Photo alt={t.ph2} src="/photos/detail.jpg" tone="teal" className="min-h-[clamp(280px,36vw,480px)]" />
      </Section>

      <Section className="flex flex-wrap gap-[clamp(2rem,6vw,5.5rem)]">
        <SectionHeading eyebrow={t.clinicEyebrow} title={t.clinicTitle} className="flex-[1_1_320px]" />
        <div className="flex flex-[1_1_380px] flex-col gap-5">
          {t.clinicP.map((paragraph) => (
            <BodyText key={paragraph}>{paragraph}</BodyText>
          ))}
        </div>
      </Section>

      <PhysioProfile photoLabel={t.ph3} eyebrow={t.docEyebrow} qualificationsTitle={t.qualTitle} qualifications={t.quals}>
        {t.docP.map((paragraph) => (
          <BodyText key={paragraph}>{paragraph}</BodyText>
        ))}
      </PhysioProfile>

      <Section className="flex flex-col gap-11">
        <SectionHeading eyebrow={t.phEyebrow} title={t.phTitle} />
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-5">
          {t.values.map(([title, body], index) => (
            <ValueCard key={title} index={index} title={title} body={body} />
          ))}
        </div>
      </Section>

      <CtaBand title={t.endTitle} body={t.endBody}>
        <ButtonLink href={`/${lang}/book/?service=assessment`}>{t.cta}</ButtonLink>
      </CtaBand>
    </>
  );
}
