import { CheckIcon } from "@/components/site/icons";
import { BandSection } from "@/components/site/section";
import { Eyebrow } from "@/components/ui/card";
import type { HomeCopy } from "@/data/home";

function Reason({ children }: { children: string }) {
  return (
    <li className="flex items-center gap-3.5 border-t border-sand-line py-5 font-semibold leading-[1.4]">
      <span aria-hidden="true" className="flex size-7.5 flex-none items-center justify-center rounded-full bg-accent text-on-accent">
        <CheckIcon />
      </span>
      {children}
    </li>
  );
}

export function WhyUs({ t }: { t: HomeCopy }) {
  return (
    <BandSection>
      <div className="rounded-lg bg-sand-200">
        <div className="mx-auto flex max-w-[1200px] flex-wrap gap-[clamp(2rem,6vw,5.5rem)] px-[clamp(1.25rem,3vw,2.5rem)] py-[clamp(2.5rem,7vw,6.5rem)]">
          <div className="flex flex-[1_1_340px] flex-col gap-5">
            <Eyebrow className="text-sand-ink">{t.whyEyebrow}</Eyebrow>
            <h2 className="type-display-lg">{t.whyTitle}</h2>
            <p className="type-body text-sand-ink">{t.whyBody}</p>
          </div>
          <ul className="grid flex-[1_1_380px] grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] content-start gap-x-8">
            {t.why.map((reason) => (
              <Reason key={reason}>{reason}</Reason>
            ))}
          </ul>
        </div>
      </div>
    </BandSection>
  );
}
