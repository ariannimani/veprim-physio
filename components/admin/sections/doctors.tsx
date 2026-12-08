"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SkeletonGroup } from "@/components/ui/skeleton";
import type { Doctor } from "@/lib/api";
import { useAdmin } from "../context";
import { DoctorDot, Panel, PlusIcon } from "../parts";
import { ServicesSkeleton } from "../skeletons";
import { DoctorDialog } from "./doctor-dialog";

function DoctorRow({ doctor, onEdit }: { doctor: Doctor; onEdit: (doctor: Doctor) => void }) {
  const { t } = useAdmin();
  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-line py-4 last:border-b-0">
      <strong className="flex min-w-50 flex-1 items-center gap-3 text-base">
        <DoctorDot color={doctor.color} className="size-4" />
        {doctor.name}
      </strong>
      <div className="flex flex-wrap gap-2">
        {doctor.main ? <Badge tone="pending">{t.mainDoctor}</Badge> : null}
        <Badge tone={doctor.active ? "confirmed" : "neutral"}>{doctor.active ? t.docActiveBadge : t.docInactive}</Badge>
      </div>
      <Button variant="quiet" size="sm" onClick={() => onEdit(doctor)}>
        {t.editService}
      </Button>
    </li>
  );
}

export function DoctorsSection() {
  const { t, doctors, servicesReady } = useAdmin();
  // `null` = closed, "new" = adding, otherwise the doctor being edited.
  const [editing, setEditing] = useState<Doctor | "new" | null>(null);

  return (
    <>
      <Panel className="animate-rise">
        <div className="flex justify-end">
          <Button size="sm" onClick={() => setEditing("new")}>
            <PlusIcon />
            {t.addDoctor}
          </Button>
        </div>
        {servicesReady ? (
          <ul>
            {doctors.map((doctor) => (
              <DoctorRow key={doctor.id} doctor={doctor} onEdit={setEditing} />
            ))}
          </ul>
        ) : (
          <SkeletonGroup label={t.loading}>
            <ServicesSkeleton />
          </SkeletonGroup>
        )}
        <span className="text-[13px] text-ink-muted">{t.docNote}</span>
      </Panel>
      {editing ? <DoctorDialog key={editing === "new" ? "new" : editing.id} doctor={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} /> : null}
    </>
  );
}
