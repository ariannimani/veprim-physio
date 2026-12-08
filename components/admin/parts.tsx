"use client";

import type { ReactNode } from "react";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { SkeletonGroup } from "@/components/ui/skeleton";
import { Notice, RetryNotice } from "@/components/ui/notice";
import type { Appointment, AppointmentStatus, DoctorColor, PaymentStatus } from "@/lib/api";
import { cn } from "@/lib/cn";
import { doctorPalette } from "@/lib/booking/doctors";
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

export function doctorName(appointment: Appointment, ctx: ReturnType<typeof useAdmin>) {
  return ctx.doctors.find((d) => d.id === appointment.doctorId)?.name ?? "—";
}

/** The palette entry of an appointment's doctor (teal if the doctor is unknown). */
export function doctorColor(appointment: Appointment, ctx: ReturnType<typeof useAdmin>) {
  return doctorPalette[ctx.doctors.find((d) => d.id === appointment.doctorId)?.color ?? "teal"];
}

/** A small dot in a doctor's colour. Decorative: the doctor's name is always next to it. */
export function DoctorDot({ color, className }: { color: DoctorColor; className?: string }) {
  return <span aria-hidden="true" className={cn("inline-block size-2.5 flex-none rounded-full", className)} style={{ backgroundColor: doctorPalette[color].strong }} />;
}

/** Doctors are worth naming in the diary only once there is more than one. */
export const manyDoctors = (ctx: ReturnType<typeof useAdmin>) => ctx.doctors.length > 1;

export function Panel({ className, ...props }: React.ComponentProps<"section">) {
  return <section className={cn("flex flex-col gap-4 rounded-lg border border-line bg-surface p-5 sm:p-7", className)} {...props} />;
}

/** Shows `skeleton` (a placeholder shaped like the view) while loading, a retry notice on failure, or the loaded view. */
export function Loadable<T>({ state, skeleton, children }: { state: { data?: T; error: boolean; retry: () => void }; skeleton: ReactNode; children: (data: T) => ReactNode }) {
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
    return <RetryNotice message={t.loadError} retryLabel={t.retry} onRetry={state.retry} />;
  }
  return <SkeletonGroup label={t.loading}>{skeleton}</SkeletonGroup>;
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

/**
 * A row of mutually exclusive choices, e.g. calendar views or status filters.
 * With more than three choices the row would not fit a phone, so there it
 * becomes a dropdown instead of a strip that scrolls sideways.
 */
export function Segmented<T extends string>({ label, options, value, onChange }: { label: string; options: [T, string][]; value: T; onChange: (value: T) => void }) {
  const wide = options.length > 3;
  return (
    <>
      {wide ? (
        <Select aria-label={label} className="min-h-11 py-2 font-bold sm:hidden" value={value} onChange={onChange} options={options.map(([id, text]) => ({ value: id, label: text }))} />
      ) : null}
      <div role="group" aria-label={label} className={cn("max-w-full gap-1 rounded-pill bg-surface-tint p-1", wide ? "hidden sm:flex" : "flex")}>
        {options.map(([id, text]) => (
          <SegmentedOption key={id} id={id} text={text} pressed={id === value} onSelect={onChange} />
        ))}
      </div>
    </>
  );
}

/** Ref callback for the just-saved appointment: brings it into view if it is off screen. */
export function scrollToSaved(element: HTMLElement | null) {
  element?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
}

/** A phone number that dials when tapped, or a dash when there is none. */
export function PhoneLink({ phone, className }: { phone: string; className?: string }) {
  if (!phone) return <span className="text-ink-muted">—</span>;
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

export function PlusIcon() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
