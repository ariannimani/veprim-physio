import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";

const control =
  "block w-full min-h-12 rounded-sm border-[1.5px] border-line-strong bg-surface px-4 py-3 text-base text-ink " +
  "placeholder:text-ink-muted/70 aria-invalid:border-danger disabled:opacity-60";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(control, className)} {...props} />;
}

// The arrow is drawn here because the native one is removed in globals.css.
const arrow =
  "bg-[url('data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%2024%2024%27%20fill=%27none%27%20stroke=%27%2306303D%27%20stroke-width=%272.5%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27%3E%3Cpath%20d=%27M6%209l6%206%206-6%27/%3E%3C/svg%3E')] " +
  "bg-[length:14px_14px] bg-[position:right_14px_center] bg-no-repeat pr-10";

export function Select({ className, ...props }: ComponentProps<"select">) {
  return <select className={cn(control, arrow, "text-ellipsis", className)} {...props} />;
}

type FieldProps = {
  label: ReactNode;
  /** Shown under the control and announced to screen readers. Says what to enter. */
  error?: ReactNode;
  hint?: ReactNode;
  className?: string;
  /** Receives the ids to wire the control to its label, hint and error. */
  children: (ids: { id: string; "aria-describedby"?: string; "aria-invalid"?: true }) => ReactNode;
};

/** A labelled control with an inline validation message. */
export function Field({ label, error, hint, className, children }: FieldProps) {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      <label htmlFor={id} className="text-[15px] font-bold">
        {label}
      </label>
      {children({ id, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined })}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-sm font-semibold text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="type-small text-ink-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
