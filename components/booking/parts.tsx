import type { ReactNode, Ref } from "react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";

type HeadingRef = Ref<HTMLHeadingElement>;

/** A step's heading. It takes focus when the step changes, hence the ref and tabIndex. */
export function StepHeading({ headingRef, display, children }: { headingRef: HeadingRef; display?: boolean; children: ReactNode }) {
  return (
    <h2 ref={headingRef} tabIndex={-1} className={display ? "type-display-md outline-none" : "type-heading-md outline-none"}>
      {children}
    </h2>
  );
}

export function Panel({ title, children, headingRef }: { title: string; children: ReactNode; headingRef: HeadingRef }) {
  return (
    <div className="flex animate-rise flex-col gap-5">
      <StepHeading headingRef={headingRef}>{title}</StepHeading>
      {children}
    </div>
  );
}

export function Spinner() {
  return <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />;
}

function SkeletonBlock({ className }: { className: string }) {
  return <span className={className} />;
}

/** Pulsing placeholders shown while something loads. */
export function LoadingBlocks({ label, count, className, blockClassName }: { label: string; count: number; className: string; blockClassName: string }) {
  return (
    <div role="status" aria-label={label} className={className}>
      {Array.from({ length: count }, (_, i) => (
        <SkeletonBlock key={i} className={blockClassName} />
      ))}
    </div>
  );
}

export function RetryNotice({ message, retryLabel, onRetry }: { message: string; retryLabel: string; onRetry: () => void }) {
  return (
    <Notice tone="error" className="items-start gap-3">
      {message}
      <Button size="sm" variant="quiet" onClick={onRetry}>
        {retryLabel}
      </Button>
    </Notice>
  );
}

export type DetailEntry = readonly [label: string, value: string];

function DetailRow({ label, value, wrap }: { label: string; value: string; wrap?: boolean }) {
  return (
    <div className="flex flex-col gap-1 border-t border-line py-3.5">
      <dt className="text-[13px] text-ink-muted">{label}</dt>
      <dd className={wrap ? "font-semibold [overflow-wrap:anywhere]" : "font-semibold"}>{value}</dd>
    </div>
  );
}

/** Label and value pairs. `wrap` lets long values such as email addresses break. */
export function DetailList({ entries, className, wrap }: { entries: readonly DetailEntry[]; className: string; wrap?: boolean }) {
  return (
    <dl className={className}>
      {entries.map(([label, value]) => (
        <DetailRow key={label} label={label} value={value} wrap={wrap} />
      ))}
    </dl>
  );
}

type StepActionsProps = {
  className: string;
  backLabel: string;
  onBack: () => void;
  backDisabled: boolean;
  /** Already says what is in progress when `busy`. */
  nextLabel: string;
  onNext: () => void;
  nextDisabled: boolean;
  busy: boolean;
};

/** The Back and Continue pair at the foot of a step. */
export function StepActions({ className, backLabel, onBack, backDisabled, nextLabel, onNext, nextDisabled, busy }: StepActionsProps) {
  return (
    <div className={className}>
      <Button variant="quiet" onClick={onBack} disabled={backDisabled}>
        {backLabel}
      </Button>
      <Button onClick={onNext} disabled={nextDisabled}>
        {busy ? <Spinner /> : null}
        {nextLabel}
      </Button>
    </div>
  );
}
