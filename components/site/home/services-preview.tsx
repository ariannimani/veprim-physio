import { Section, SectionHeading } from "@/components/site/section";
import { ButtonLink } from "@/components/ui/button";
import { ServiceCard } from "@/components/ui/service-card";
import type { Service } from "@/data/services";
import { formatEur, formatMinutes } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import type { HomeCopy } from "@/data/home";

function FeaturedServiceCard({ service, lang }: { service: Service; lang: Locale }) {
  return (
    <ServiceCard
      href={`/${lang}/book/?service=${service.id}`}
      name={service.name[lang]}
      description={service.summary[lang]}
      duration={formatMinutes(service.minutes)}
      price={formatEur(service.priceEur, lang)}
      photoAlt={service.photoAlt[lang]}
      photoSrc={service.photo}
      tone={service.tone}
    />
  );
}

export function ServicesPreview({ lang, t, featured }: { lang: Locale; t: HomeCopy; featured: Service[] }) {
  return (
    <Section className="flex flex-col gap-11">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <SectionHeading eyebrow={t.svcEyebrow} title={t.svcTitle} />
        <ButtonLink href={`/${lang}/services/`} variant="secondary" size="sm">
          {t.svcAll}
        </ButtonLink>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,250px),1fr))] gap-5">
        {featured.map((service) => (
          <FeaturedServiceCard key={service.id} service={service} lang={lang} />
        ))}
      </div>
    </Section>
  );
}
