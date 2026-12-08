import type { ReactNode } from "react";
import { Eyebrow } from "@/components/ui/card";
import type { ServiceRecord } from "@/lib/api";
import { clinicTimeZone } from "@/data/clinic";
import { cn } from "@/lib/cn";
import { formatMinutes } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import type { BookingCopy } from "@/data/booking";

function SummaryItem({ label, value, detail }: { label: string; value: string; detail: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 border-t border-brand-line pt-4">
      <span className="text-[13px] text-on-brand-muted">{label}</span>
      <strong>{value}</strong>
      {detail !== null ? <span className="text-sm text-on-brand-muted">{detail}</span> : null}
    </div>
  );
}

type BookingSummaryProps = {
  t: BookingCopy;
  lang: Locale;
  service: ServiceRecord | null;
  dateLabel: string;
  time: string | null;
  total: string;
  /** On small screens the summary gives way to the confirmation. */
  hideWhenNarrow: boolean;
};

export function BookingSummary({ t, lang, service, dateLabel, time, total, hideWhenNarrow }: BookingSummaryProps) {
  return (
    <aside aria-label={t.sum} className={cn("flex flex-col gap-4 rounded-lg bg-brand-deep p-5 sm:p-7 text-on-brand lg:sticky lg:top-28", hideWhenNarrow && "max-lg:hidden")}>
      <Eyebrow className="text-on-brand-muted">{t.sum}</Eyebrow>
      <SummaryItem label={t.service} value={service?.name[lang] ?? t.none} detail={service?.minutes != null ? formatMinutes(service.minutes) : null} />
      <SummaryItem
        label={t.when}
        value={dateLabel}
        detail={
          time ? (
            <>
              {time} ({clinicTimeZone})
            </>
          ) : null
        }
      />
      <div className="flex items-baseline justify-between gap-3 border-t border-brand-line pt-4">
        <span className="text-[13px] text-on-brand-muted">{t.total}</span>
        <strong className="font-display text-3xl">{total}</strong>
      </div>
      <span className="text-[13px] leading-[1.6] text-on-brand-muted">{t.sumNote}</span>
    </aside>
  );
}
