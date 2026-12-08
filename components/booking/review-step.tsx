import Link from "next/link";
import type { Ref } from "react";
import type { Locale } from "@/lib/i18n";
import type { BookingCopy } from "@/data/booking";
import { DetailList, Panel, type DetailEntry } from "./parts";

type ReviewStepProps = {
  t: BookingCopy;
  lang: Locale;
  headingRef: Ref<HTMLHeadingElement>;
  entries: readonly DetailEntry[];
  consent: boolean;
  onConsent: (consent: boolean) => void;
  /** True once the patient tried to continue without agreeing. */
  tried: boolean;
};

export function ReviewStep({ t, lang, headingRef, entries, consent, onConsent, tried }: ReviewStepProps) {
  return (
    <Panel title={t.s4} headingRef={headingRef}>
      <DetailList entries={entries} wrap className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] gap-x-8" />
      <label className="flex cursor-pointer items-start gap-3 text-[15px] leading-[1.6]">
        <input type="checkbox" checked={consent} onChange={(e) => onConsent(e.target.checked)} aria-invalid={tried && !consent} className="mt-0.5 size-6 flex-none accent-action" />
        <span>
          {t.consentA}{" "}
          <Link href={`/${lang}/legal/#cancellation`} target="_blank" className="font-semibold text-brand underline underline-offset-4">
            {t.consentLink}
          </Link>
          .
        </span>
      </label>
      {tried && !consent ? (
        <p role="alert" className="text-sm font-semibold text-danger">
          {t.consentErr}
        </p>
      ) : null}
    </Panel>
  );
}
