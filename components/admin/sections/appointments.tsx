"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { api, type Appointment, type AppointmentStatus } from "@/lib/api";
import { addDays, formatShortDate } from "@/lib/dates";
import { useAdmin, useAdminLoad } from "../context";
import { cn } from "@/lib/cn";
import { DoctorDot, ListHeader, Loadable, Panel, PaymentBadge, Segmented, StatusBadge, doctorName, manyDoctors, scrollToSaved, serviceName } from "../parts";
import { useToday } from "@/hooks/use-today";
import { ListSkeleton } from "../skeletons";

/** Rows shown at first in long lists; more are revealed on request. */
const PAGE_SIZE = 30;

function AppointmentRow({ appointment: a }: { appointment: Appointment }) {
  const ctx = useAdmin();
  const saved = ctx.justSaved?.id === a.id;
  return (
    <li className="md:border-b md:border-line md:last:border-b-0">
      <button
        type="button"
        ref={saved ? scrollToSaved : undefined}
        onClick={() => ctx.openAppointment(a)}
        className={cn(
          "grid w-full grid-cols-2 items-center gap-x-3 gap-y-2 rounded-md border border-line bg-surface p-4 text-left text-[15px] hover:bg-ground md:grid-cols-[1.1fr_1.2fr_1.4fr_1.1fr_1fr] md:rounded-none md:border-0 md:px-5 md:py-3.5",
          saved && "relative z-10 animate-blink ring-3 ring-accent ring-inset",
        )}
      >
        <strong className="whitespace-nowrap max-md:order-1">
          {formatShortDate(a.date, ctx.lang)} · {a.time}
        </strong>
        <span className="font-semibold max-md:order-3 max-md:col-span-2">{a.patient.name}</span>
        <span className="text-ink-muted max-md:order-4 max-md:col-span-2">
          {serviceName(a, ctx)}
          {manyDoctors(ctx) ? (
            <span className="flex items-center gap-1.5 text-[13px]">
              <DoctorDot color={ctx.doctors.find((d) => d.id === a.doctorId)?.color ?? "teal"} />
              {doctorName(a, ctx)}
            </span>
          ) : null}
        </span>
        <span className="max-md:order-2 max-md:justify-self-end">
          <StatusBadge status={a.status} />
        </span>
        <span className="max-md:order-5 max-md:col-span-2">
          <PaymentBadge payment={a.payment} />
        </span>
      </button>
    </li>
  );
}

export function AppointmentsSection() {
  const { t, version } = useAdmin();
  const [filter, setFilter] = useState<"all" | AppointmentStatus>("all");
  const today = useToday();
  const [shown, setShown] = useState(PAGE_SIZE);
  const state = useAdminLoad(() => api.listAppointments({ from: today, to: addDays(today, 90) }), [today, version]);

  return (
    <div className="flex animate-rise flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label={t.filter}
          value={filter}
          onChange={(value) => {
            setFilter(value);
            setShown(PAGE_SIZE);
          }}
          options={[["all", t.all], ["confirmed", t.status.confirmed], ["pending", t.status.pending], ["cancelled", t.status.cancelled]]}
        />
        <span className="text-[13px] text-ink-muted">{t.upcomingNote}</span>
      </div>
      <Loadable state={state} skeleton={<ListSkeleton columns="md:grid-cols-[1.1fr_1.2fr_1.4fr_1.1fr_1fr]" />}>
        {(all) => {
          const rows = all.filter((a) => filter === "all" || a.status === filter).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
          if (rows.length === 0) return <Panel className="text-ink-muted">{t.noRows}</Panel>;
          return (
            <>
              {/* One list for every screen size: a table-like grid on wide screens, stacked cards on phones. */}
              <ul className="flex flex-col gap-2 md:gap-0 md:overflow-hidden md:rounded-lg md:border md:border-line md:bg-surface">
                <ListHeader columns="grid-cols-[1.1fr_1.2fr_1.4fr_1.1fr_1fr]" labels={[t.when, t.patient, t.service, t.statusLabel, t.payment]} />
                {rows.slice(0, shown).map((a) => (
                  <AppointmentRow key={a.id} appointment={a} />
                ))}
              </ul>
              {rows.length > shown ? (
                <Button variant="quiet" size="sm" className="self-center" onClick={() => setShown(shown + PAGE_SIZE)}>
                  {t.showMore} ({rows.length - shown})
                </Button>
              ) : null}
            </>
          );
        }}
      </Loadable>
    </div>
  );
}
