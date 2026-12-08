import { Section, SectionHeading } from "@/components/site/section";
import type { Service } from "@/data/services";
import type { Locale } from "@/lib/i18n";
import type { HomeCopy } from "@/data/home";

function TestimonialCard({ quote, name, treatment }: { quote: string; name: string; treatment: string }) {
  return (
    <figure className="flex flex-col gap-6 rounded-lg bg-surface p-5 sm:p-8">
      <blockquote className="grow font-display text-[22px] leading-[1.45]">{quote}</blockquote>
      <figcaption className="flex flex-col gap-1 border-t border-surface-tint pt-4.5">
        <strong className="text-[15px]">{name}</strong>
        <span className="text-[13px] text-ink-muted">{treatment}</span>
      </figcaption>
    </figure>
  );
}

export function Testimonials({ lang, t, featured }: { lang: Locale; t: HomeCopy; featured: Service[] }) {
  return (
    <Section className="flex flex-col gap-11">
      <SectionHeading eyebrow={t.tsEyebrow} title={t.tsTitle} />
      <div data-reveal-group="" className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-5">
        {featured.slice(0, 3).map((service) => (
          <TestimonialCard key={service.id} quote={t.tsQuote} name={t.tsName} treatment={service.name[lang]} />
        ))}
      </div>
    </Section>
  );
}
