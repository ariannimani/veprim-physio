import type { ReactNode, Ref } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

type HeadingRef = Ref<HTMLHeadingElement>;

/** A step's heading. It takes focus when the step changes, hence the ref and tabIndex. */
export function StepHeading({ headingRef, display, children }: { headingRef: HeadingRef; display?: boolean; children: ReactNode }) {
  return (
    <h2 ref={headingRef} tabIndex={-1} className={cn("scroll-mt-28 outline-none", display ? "type-display-md" : "type-heading-md")}>
      {children}
    </h2>
  );
}

export function Panel({ title, children, headingRef }: { title: string; children: ReactNode; headingRef: HeadingRef }) {
  return (
    <div className="flex grow animate-rise flex-col gap-5">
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
  backLabel: string;
  onBack: () => void;
  backDisabled: boolean;
  /** Already says what is in progress when `busy`. */
  nextLabel: string;
  onNext: () => void;
  nextDisabled: boolean;
  busy: boolean;
};

/** The booking card's padding, which the action bar reaches across. */
const cardPad = "clamp(1.25rem,3vw,2.5rem)";

/**
 * The Back and Continue pair at the foot of a step.
 *
 * Steps differ a lot in height, so a bar at the end of the content would move
 * with every step. This one stays at the bottom of the screen while the card
 * runs below it, and settles at the card's foot once that is in view: the
 * buttons are always in the same place and never need scrolling to reach.
 */
export function StepActions({ backLabel, onBack, backDisabled, nextLabel, onNext, nextDisabled, busy }: StepActionsProps) {
  return (
    <div
      className={cn(
        "sticky bottom-0 z-10 mt-auto flex flex-wrap justify-between gap-3 rounded-b-lg border-t border-line bg-surface pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]",
        // A soft fade above the bar: content that runs under it visibly continues, instead of ending at a hard edge.
        "before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:mb-px before:h-8 before:bg-linear-to-t before:from-surface before:to-transparent",
      )}
      style={{ marginInline: `calc(-1 * ${cardPad})`, marginBottom: `calc(-1 * ${cardPad})`, paddingInline: cardPad }}
    >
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
