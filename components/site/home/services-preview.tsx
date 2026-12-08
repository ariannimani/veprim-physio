import { Section, SectionHeading } from "@/components/site/section";
import { FeaturedServices } from "./featured-services";
import { ButtonLink } from "@/components/ui/button";
import type { Locale } from "@/lib/i18n";
import type { HomeCopy } from "@/data/home";

export function ServicesPreview({ lang, t }: { lang: Locale; t: HomeCopy }) {
  return (
    <Section className="flex flex-col gap-11">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <SectionHeading eyebrow={t.svcEyebrow} title={t.svcTitle} />
        <ButtonLink href={`/${lang}/services/`} variant="secondary" size="sm">
          {t.svcAll}
        </ButtonLink>
      </div>
      <FeaturedServices lang={lang} loadingLabel={t.servicesLoading} />
    </Section>
  );
}
