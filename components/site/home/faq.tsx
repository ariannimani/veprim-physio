import Link from "next/link";
import { Section, SectionHeading } from "@/components/site/section";
import type { Locale } from "@/lib/i18n";
import type { HomeCopy } from "@/data/home";

function FaqItem({ question, answer, open }: { question: string; answer: string; open: boolean }) {
  return (
    <details name="faq" open={open} className="group overflow-hidden rounded-lg bg-surface">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6.5 py-5.5 text-[17px] font-semibold hover:bg-ground/60 [&::-webkit-details-marker]:hidden">
        <span>{question}</span>
        <span aria-hidden="true" className="flex-none font-display text-[26px] leading-none text-brand-soft group-open:hidden">
          +
        </span>
        <span aria-hidden="true" className="hidden flex-none font-display text-[26px] leading-none text-brand-soft group-open:inline">
          –
        </span>
      </summary>
      <p className="max-w-160 px-6.5 pb-6 text-[15px] leading-[1.85] text-ink-muted">{answer}</p>
    </details>
  );
}

export function Faq({ lang, t }: { lang: Locale; t: HomeCopy }) {
  return (
    <Section className="flex flex-wrap gap-[clamp(2rem,6vw,5.5rem)]">
      <div className="flex flex-[1_1_300px] flex-col items-start gap-4">
        <SectionHeading eyebrow={t.faqEyebrow} title={t.faqTitle} />
        <Link href={`/${lang}/legal/`} className="py-3 text-sm font-semibold text-brand underline underline-offset-[5px]">
          {t.faqLink}
        </Link>
      </div>
      {/* Native <details> elements: the accordion needs no JavaScript. */}
      <div className="flex flex-[2_1_460px] flex-col gap-2.5">
        {t.faqs.map(([question, answer], index) => (
          <FaqItem key={question} question={question} answer={answer} open={index === 0} />
        ))}
      </div>
    </Section>
  );
}
