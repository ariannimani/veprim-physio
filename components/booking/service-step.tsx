import type { Ref } from "react";
import type { ServiceRecord } from "@/lib/api";
import { formatEur, formatMinutes } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import type { BookingCopy } from "@/data/booking";
import { Panel } from "./parts";

type ServiceOptionProps = { option: ServiceRecord; lang: Locale; checked: boolean; onPick: (id: string) => void };

function ServiceOption({ option, lang, checked, onPick }: ServiceOptionProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      onClick={() => onPick(option.id)}
      className="flex flex-col gap-2 rounded-md border-[1.5px] border-line bg-surface p-5 text-left transition-colors hover:border-brand aria-checked:border-brand aria-checked:bg-surface-teal/50"
    >
      <span className="flex items-baseline justify-between gap-3">
        <strong className="text-[17px]">{option.name[lang]}</strong>
        <strong className="text-[17px] whitespace-nowrap">{formatEur(option.priceEur, lang)}</strong>
      </span>
      <span className="text-sm leading-[1.6] text-ink-muted">{option.summary[lang]}</span>
      {option.minutes !== null ? <span className="text-[13px] font-semibold text-ink-label">{formatMinutes(option.minutes)}</span> : null}
    </button>
  );
}

type ServiceStepProps = {
  t: BookingCopy;
  lang: Locale;
  headingRef: Ref<HTMLHeadingElement>;
  services: readonly ServiceRecord[];
  serviceId: string | null;
  onPick: (id: string) => void;
};

export function ServiceStep({ t, lang, headingRef, services, serviceId, onPick }: ServiceStepProps) {
  return (
    <Panel title={t.s1} headingRef={headingRef}>
      <div role="radiogroup" aria-label={t.s1} className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-3">
        {services.map((option) => (
          <ServiceOption key={option.id} option={option} lang={lang} checked={option.id === serviceId} onPick={onPick} />
        ))}
      </div>
    </Panel>
  );
}
