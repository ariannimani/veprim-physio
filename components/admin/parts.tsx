"use client";

import type { ReactNode } from "react";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import type { Appointment, AppointmentStatus, PaymentStatus } from "@/lib/api";
import { cn } from "@/lib/cn";
import { useAdmin } from "./context";

const statusTone: Record<AppointmentStatus, BadgeTone> = { confirmed: "confirmed", pending: "pending", cancelled: "neutral" };
const payTone: Record<PaymentStatus, BadgeTone> = { paid: "confirmed", pending: "pending", clinic: "pending", refund_due: "danger", refunded: "neutral", none: "neutral" };

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  const { t } = useAdmin();
  return <Badge tone={statusTone[status]}>{t.status[status]}</Badge>;
}

export function PaymentBadge({ payment }: { payment: PaymentStatus }) {
  const { t } = useAdmin();
  return <Badge tone={payTone[payment]}>{t.pay[payment]}</Badge>;
}

export function serviceName(appointment: Appointment, ctx: ReturnType<typeof useAdmin>) {
  return ctx.services.find((s) => s.id === appointment.serviceId)?.name[ctx.lang] ?? appointment.serviceId;
}

export function Panel({ className, ...props }: React.ComponentProps<"section">) {
  return <section className={cn("flex flex-col gap-4 rounded-lg border border-line bg-surface p-5 sm:p-7", className)} {...props} />;
}

function SkeletonBar() {
  return <span className="h-20 animate-pulse rounded-lg bg-surface-tint" />;
}

/** Shows the loading skeleton, a retry notice, or the loaded view. */
export function Loadable<T>({ state, children }: { state: { data?: T; error: boolean; retry: () => void }; children: (data: T) => ReactNode }) {
  const { t } = useAdmin();
  if (state.data !== undefined) {
    return (
      <>
        {state.error ? <Notice tone="error">{t.loadError}</Notice> : null}
        {children(state.data)}
      </>
    );
  }
  if (state.error) {
    return (
      <Notice tone="error" className="items-start gap-3">
        {t.loadError}
        <Button size="sm" variant="quiet" onClick={state.retry}>
          {t.retry}
        </Button>
      </Notice>
    );
  }
  return (
    <div role="status" aria-label={t.loading} className="flex flex-col gap-3">
      {[0, 1, 2].map((i) => (
        <SkeletonBar key={i} />
      ))}
    </div>
  );
}

function SegmentedOption<T extends string>({ id, text, pressed, onSelect }: { id: T; text: string; pressed: boolean; onSelect: (id: T) => void }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={() => onSelect(id)}
      className="min-h-10 flex-none rounded-pill px-4 text-sm font-bold whitespace-nowrap text-ink aria-pressed:bg-brand aria-pressed:text-on-brand"
    >
      {text}
    </button>
  );
}

/** A row of mutually exclusive choices, e.g. calendar views or status filters. */
export function Segmented<T extends string>({ label, options, value, onChange }: { label: string; options: [T, string][]; value: T; onChange: (value: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex max-w-full gap-1 overflow-x-auto rounded-pill bg-surface-tint p-1">
      {options.map(([id, text]) => (
        <SegmentedOption key={id} id={id} text={text} pressed={id === value} onSelect={onChange} />
      ))}
    </div>
  );
}

/** A phone number that dials when tapped. */
export function PhoneLink({ phone, className }: { phone: string; className?: string }) {
  return (
    <a href={`tel:${phone.replace(/\s/g, "")}`} className={className}>
      {phone}
    </a>
  );
}

/** An inline message for a failed action, announced to screen readers. */
export function ErrorText({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="text-sm font-semibold text-danger">
      {children}
    </p>
  );
}

function ListHeaderCell({ label }: { label: string }) {
  return <span>{label}</span>;
}

/** The column titles of a list that reads as a table on wide screens. `columns` is the grid-cols class the rows also use at md. */
export function ListHeader({ columns, labels }: { columns: string; labels: string[] }) {
  return (
    <li aria-hidden="true" className={cn("hidden", columns, "gap-3 border-b border-line bg-ground px-5 py-3 text-xs font-bold tracking-[0.08em] text-ink-muted uppercase md:grid")}>
      {labels.map((label) => (
        <ListHeaderCell key={label} label={label} />
      ))}
    </li>
  );
}
