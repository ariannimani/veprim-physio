"use client";

import { Notice } from "@/components/ui/notice";
import { api, type PatientSummary } from "@/lib/api";
import { formatShortDate } from "@/lib/dates";
import { useAdmin, useAdminLoad } from "../context";
import { ListHeader, Loadable, Panel, PhoneLink } from "../parts";
import { ListSkeleton } from "../skeletons";

function PatientRow({ patient: p }: { patient: PatientSummary }) {
  const { t, lang } = useAdmin();
  return (
    <li className="grid grid-cols-1 items-center gap-x-3 gap-y-1 rounded-md border border-line bg-surface p-4 text-[15px] md:grid-cols-[1.3fr_1fr_1.6fr_0.6fr_1fr] md:rounded-none md:border-0 md:border-b md:px-5 md:py-3.5 md:last:border-b-0">
      <strong>{p.name}</strong>
      <PhoneLink phone={p.phone} className="flex min-h-11 items-center text-brand underline underline-offset-4 md:min-h-0" />
      <span className="text-ink-muted [overflow-wrap:anywhere]">{p.email || "—"}</span>
      <span>
        <span className="text-ink-muted md:hidden">{t.visits}: </span>
        {p.visits}
      </span>
      <span>
        <span className="text-ink-muted md:hidden">{t.nextAppt}: </span>
        {p.next ? `${formatShortDate(p.next.date, lang)} · ${p.next.time}` : "—"}
      </span>
    </li>
  );
}

export function PatientsSection() {
  const { t, version } = useAdmin();
  const state = useAdminLoad(() => api.listPatients(), [version]);

  return (
    <div className="flex animate-rise flex-col gap-4">
      <Notice>{t.patNote}</Notice>
      <Loadable state={state} skeleton={<ListSkeleton columns="md:grid-cols-[1.3fr_1fr_1.6fr_0.6fr_1fr]" />}>
        {(patients) =>
          patients.length === 0 ? (
            <Panel className="text-ink-muted">{t.noPatients}</Panel>
          ) : (
            <ul className="grid gap-2 md:block md:overflow-hidden md:rounded-lg md:border md:border-line md:bg-surface">
              <ListHeader columns="grid-cols-[1.3fr_1fr_1.6fr_0.6fr_1fr]" labels={[t.patient, t.phone, "Email", t.visits, t.nextAppt]} />
              {patients.map((p) => (
                <PatientRow key={p.phone || `name:${p.name}`} patient={p} />
              ))}
            </ul>
          )
        }
      </Loadable>
    </div>
  );
}
