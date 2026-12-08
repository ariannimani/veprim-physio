import { MapPlaceholder, Panel, Section } from "@/components/site/section";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/card";
import { contact } from "@/data/clinic";
import type { Locale } from "@/lib/i18n";
import type { HomeCopy } from "@/data/home";

function HourLine({ children }: { children: string }) {
  return <span className="block">{children}</span>;
}

export function Location({ lang, t }: { lang: Locale; t: HomeCopy }) {
  return (
    <Section className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,340px),1fr))] gap-5">
      <Panel gap={6}>
        <Eyebrow>{t.locEyebrow}</Eyebrow>
        <h2 className="type-display-md">{t.locTitle}</h2>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3.5 self-stretch text-[15px] leading-[1.6]">
          <dt className="text-ink-muted">{t.addr}</dt>
          <dd className="font-semibold">
            {contact.street}, {contact.postcode} {contact.city[lang]}
          </dd>
          <dt className="text-ink-muted">{t.phone}</dt>
          <dd className="font-semibold">{contact.phone}</dd>
          <dt className="text-ink-muted">Email</dt>
          <dd className="font-semibold [overflow-wrap:anywhere]">{contact.email}</dd>
          <dt className="text-ink-muted">{t.hours}</dt>
          <dd className="font-semibold">
            {t.hourLines.map((line) => (
              <HourLine key={line}>{line}</HourLine>
            ))}
          </dd>
        </dl>
        <ButtonLink href={`/${lang}/book/`}>{t.cta}</ButtonLink>
      </Panel>
      <MapPlaceholder label={t.map} />
    </Section>
  );
}
