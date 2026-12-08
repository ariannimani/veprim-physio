import { cn } from "@/lib/cn";

type StepperProps = {
  steps: readonly string[];
  /** Zero-based index of the current step. Pass `steps.length` when all are done. */
  current: number;
  label: string;
  className?: string;
};

function StepItem({ step, index, current }: { step: string; index: number; current: number }) {
  const done = index < current;
  const active = index === current;
  return (
    <li
      aria-current={active ? "step" : undefined}
      className={cn(
        "flex items-center gap-2 rounded-pill border border-transparent p-1 text-sm font-semibold @2xl:flex-[1_1_150px] @2xl:gap-3 @2xl:py-2.5 @2xl:pr-3.5 @2xl:pl-2.5",
        active && "min-w-0 flex-1 border-line-strong bg-surface pr-3 font-extrabold",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-[34px] flex-none items-center justify-center rounded-full text-sm font-extrabold",
          done ? "bg-brand text-on-brand" : active ? "bg-accent text-on-accent" : "bg-surface-tint text-ink-muted",
        )}
      >
        {done ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        ) : (
          index + 1
        )}
      </span>
      <span className={cn("truncate", !active && "sr-only @2xl:not-sr-only")}>{step}</span>
    </li>
  );
}

/**
 * Progress row for the booking flow. It shows progress only: moving between
 * steps uses the Back and Continue buttons. On narrow containers only the
 * current step keeps its label.
 */
export function Stepper({ steps, current, label, className }: StepperProps) {
  return (
    <div className={cn("@container", className)}>
      <ol aria-label={label} className="flex list-none flex-nowrap items-center gap-1.5 @2xl:flex-wrap @2xl:gap-x-2 @2xl:gap-y-2.5">
        {steps.map((step, i) => (
          <StepItem key={step} step={step} index={i} current={current} />
        ))}
      </ol>
    </div>
  );
}
