"use client";

import type { ReactNode } from "react";
import type { Appointment } from "@/lib/api";
import { cn } from "@/lib/cn";
import { formatShortDate } from "@/lib/dates";
import { formatEur, formatMinutes } from "@/lib/format";
import { useAdmin } from "../context";
import { DoctorDot, PaymentBadge, PhoneLink, StatusBadge, doctorName, manyDoctors, serviceName } from "../parts";

function Fact({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-ink-muted">{label}</dt>
      <dd className={cn("font-semibold", className)}>{children}</dd>
    </>
  );
}

/** Who, what, when and how much: the read-only part of the appointment dialog. */
export function AppointmentFacts({ appointment }: { appointment: Appointment }) {
  const ctx = useAdmin();
  const { t, lang } = ctx;
  return (
    <>
      <h3 className="type-heading-md">{appointment.patient.name}</h3>
      <div className="flex flex-wrap gap-2">
        <StatusBadge status={appointment.status} />
        <PaymentBadge payment={appointment.payment} />
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-2.5 text-[15px]">
        <Fact label={t.service}>
          {serviceName(appointment, ctx)} · {formatMinutes(appointment.minutes)}
        </Fact>
        {manyDoctors(ctx) ? (
          <Fact label={t.doctor} className="flex items-center gap-2">
            <DoctorDot color={ctx.doctors.find((d) => d.id === appointment.doctorId)?.color ?? "teal"} />
            {doctorName(appointment, ctx)}
          </Fact>
        ) : null}
        <Fact label={t.when}>
          {formatShortDate(appointment.date, lang)} · {appointment.time}
        </Fact>
        <Fact label={t.amount}>{formatEur(appointment.priceEur, lang)}</Fact>
        <Fact label={t.phone}>
          <PhoneLink phone={appointment.patient.phone} className="text-brand underline underline-offset-4" />
        </Fact>
        <Fact label="Email" className="[overflow-wrap:anywhere]">
          {appointment.patient.email || "—"}
        </Fact>
      </dl>
      <p className="text-[13px] text-ink-muted">{t.bySource[appointment.source]}</p>
    </>
  );
}
