import { CheckIcon } from "@/components/site/icons";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/card";
import { Photo } from "@/components/ui/photo";
import type { Locale } from "@/lib/i18n";
import type { HomeCopy } from "@/data/home";

function HeroBullet({ children }: { children: string }) {
  return (
    <li className="flex items-center gap-2">
      <CheckIcon className="text-brand" />
      {children}
    </li>
  );
}

export function Hero({ lang, t }: { lang: Locale; t: HomeCopy }) {
  const base = `/${lang}`;
  return (
    <section className="p-4">
      <div className="flex flex-wrap overflow-hidden rounded-lg bg-surface-teal">
        <div className="stagger-rise flex flex-[1_1_460px] flex-col items-start justify-center gap-6 px-[clamp(1.25rem,5vw,5rem)] py-[clamp(2.25rem,6vw,6rem)]">
          <Eyebrow>{t.eyebrow}</Eyebrow>
          <h1 className="type-display-xl">
            {t.h1[0]}
            <br />
            {t.h1[1]}
          </h1>
          <p className="max-w-120 text-[17px] leading-[1.8] text-ink-muted">{t.sub}</p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href={`${base}/book/`}>{t.cta}</ButtonLink>
            <ButtonLink href={`${base}/services/`} variant="secondary">
              {t.cta2}
            </ButtonLink>
          </div>
          <ul className="mt-2 flex flex-wrap gap-x-7 gap-y-2.5 self-stretch border-t border-teal-200 pt-5 text-sm">
            {t.bullets.map((bullet) => (
              <HeroBullet key={bullet}>{bullet}</HeroBullet>
            ))}
          </ul>
        </div>
        <Photo alt={t.heroAlt} src="/photos/hero.jpg" priority className="min-h-[clamp(380px,48vw,680px)] flex-[1_1_380px] rounded-none" />
      </div>
    </section>
  );
}
