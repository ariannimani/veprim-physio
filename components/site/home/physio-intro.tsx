import { BodyText, Section, SectionHeading } from "@/components/site/section";
import { ButtonLink } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import type { Locale } from "@/lib/i18n";
import type { HomeCopy } from "@/data/home";

function Chip({ children }: { children: string }) {
  return <li className="rounded-pill bg-surface-tint px-3.5 py-2 text-[13px] font-semibold text-sand-ink">{children}</li>;
}

export function PhysioIntro({ lang, t }: { lang: Locale; t: HomeCopy }) {
  const base = `/${lang}`;
  return (
    <Section className="flex flex-wrap items-center gap-[clamp(2rem,6vw,5.5rem)]">
      <div className="relative flex-[1_1_340px] pb-9">
        <Photo alt={t.portraitAlt} src="/photos/hands.jpg" tone="teal" className="min-h-[clamp(380px,40vw,560px)]" />
        <div className="absolute bottom-0 left-6 flex flex-col gap-1 rounded-md bg-surface px-6 py-4.5 shadow-float">
          <span className="font-display text-[22px]">Veprim Tigani</span>
          <span className="type-label text-ink-label">{t.role}</span>
        </div>
      </div>
      <div className="flex flex-[1_1_380px] flex-col items-start gap-5.5">
        <SectionHeading eyebrow={t.docEyebrow} title={t.docTitle} />
        <BodyText>{t.docBody}</BodyText>
        <ul className="flex flex-wrap gap-2">
          {t.docChips.map((chip) => (
            <Chip key={chip}>{chip}</Chip>
          ))}
        </ul>
        <div className="mt-1.5 flex flex-wrap gap-3">
          <ButtonLink href={`${base}/about/`} className="border-brand bg-brand">
            {t.docLink}
          </ButtonLink>
          <ButtonLink href={`${base}/contact/`} variant="secondary">
            {t.hoursLink}
          </ButtonLink>
        </div>
      </div>
    </Section>
  );
}
