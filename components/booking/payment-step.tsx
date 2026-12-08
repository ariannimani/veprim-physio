import type { Ref } from "react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import type { PendingBooking } from "@/lib/api";
import type { BookingCopy } from "@/data/booking";
import { Panel, StepActions, StepHeading } from "./parts";
import type { MockOutcome } from "./types";

const mockOutcomes = ["success", "declined"] as const;

type MockOutcomeOptionProps = { value: MockOutcome; label: string; checked: boolean; onPick: (value: MockOutcome) => void };

function MockOutcomeOption({ value, label, checked, onPick }: MockOutcomeOptionProps) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3">
      <input type="radio" name="mock-outcome" checked={checked} onChange={() => onPick(value)} className="size-5 accent-action" />
      {label}
    </label>
  );
}

type PaymentStepProps = {
  t: BookingCopy;
  headingRef: Ref<HTMLHeadingElement>;
  provider: PendingBooking["payment"]["provider"] | undefined;
  countdown: string;
  total: string;
  declined: boolean;
  outcome: MockOutcome;
  onOutcome: (outcome: MockOutcome) => void;
  busy: boolean;
  onBack: () => void;
  onPay: () => void;
};

export function PaymentStep({ t, headingRef, provider, countdown, total, declined, outcome, onOutcome, busy, onBack, onPay }: PaymentStepProps) {
  return (
    <Panel title={t.s5} headingRef={headingRef}>
      <p className="flex items-center gap-3 rounded-sm bg-surface-teal p-4 text-[15px]">
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-none text-brand">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
        <span>
          {t.hold} <strong className="tabular-nums">{countdown}</strong>
        </span>
      </p>
      {declined ? (
        <Notice tone="error">
          <strong>{t.failA}</strong>
          {t.failB}
        </Notice>
      ) : null}
      {provider === "mock" ? (
        <Notice tone="demo" title={t.mockTag} className="gap-3">
          <p>{t.mockBody}</p>
          <fieldset className="flex flex-col gap-1">
            <legend className="mb-1 font-bold">{t.mockPick}</legend>
            {mockOutcomes.map((value) => (
              <MockOutcomeOption key={value} value={value} label={value === "success" ? t.mockOk : t.mockFail} checked={outcome === value} onPick={onOutcome} />
            ))}
          </fieldset>
        </Notice>
      ) : null}
      <p className="type-small text-ink-muted">{t.payNote}</p>
      <StepActions
        className="flex flex-wrap justify-between gap-3"
        backLabel={t.back}
        onBack={onBack}
        backDisabled={busy}
        nextLabel={busy ? t.paying : provider === "redirect" ? t.toBank : `${t.pay} ${total}`}
        onNext={onPay}
        nextDisabled={busy}
        busy={busy}
      />
    </Panel>
  );
}

type HoldExpiredProps = { t: BookingCopy; headingRef: Ref<HTMLHeadingElement>; onChooseAgain: () => void };

/** Shown in place of the payment step once the held slot has been released. */
export function HoldExpired({ t, headingRef, onChooseAgain }: HoldExpiredProps) {
  return (
    <div role="alert" className="flex animate-rise flex-col items-start gap-4">
      <StepHeading headingRef={headingRef}>{t.expA}</StepHeading>
      <p className="type-body text-ink-muted">{t.expB}</p>
      <Button onClick={onChooseAgain}>{t.expBtn}</Button>
    </div>
  );
}
