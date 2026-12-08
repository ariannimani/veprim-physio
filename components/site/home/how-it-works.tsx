import { CardNumber, Section, SectionHeading } from "@/components/site/section";
import type { HomeCopy } from "@/data/home";

function StepCard({ index, title, body }: { index: number; title: string; body: string }) {
  return (
    <li className="flex flex-col gap-3 rounded-lg bg-surface p-5 sm:p-7">
      <CardNumber index={index} />
      <strong className="mt-2 text-[17px]">{title}</strong>
      <span className="text-sm leading-[1.75] text-ink-muted">{body}</span>
    </li>
  );
}

export function HowItWorks({ t }: { t: HomeCopy }) {
  return (
    <Section className="flex flex-col gap-11">
      <SectionHeading eyebrow={t.howEyebrow} title={t.howTitle} />
      <ol data-reveal-group="" className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,230px),1fr))] gap-5">
        {t.steps.map(([title, body], index) => (
          <StepCard key={title} index={index} title={title} body={body} />
        ))}
      </ol>
    </Section>
  );
}
