"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { LazyImage } from "@/components/ui/photo";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import type { ServiceRecord } from "@/lib/api";
import { formatEur, formatMinutes } from "@/lib/format";
import { useAdmin } from "../context";
import { Panel, PlusIcon } from "../parts";
import { ServiceDialog } from "./service-dialog";
import { SkeletonGroup } from "@/components/ui/skeleton";
import { ServicesSkeleton } from "../skeletons";

function ServiceRow({ service, onEdit }: { service: ServiceRecord; onEdit: (service: ServiceRecord) => void }) {
  const { t, lang } = useAdmin();
  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-line py-4 last:border-b-0">
      {/* The photo as the card shows it, or the card's colour alone. Decorative here: the name says which service it is. */}
      <span aria-hidden="true" className={cn("relative size-14 flex-none overflow-hidden rounded-sm", service.tone === "sand" ? "bg-sand" : "bg-teal-200")}>
        {service.photo ? <LazyImage src={service.photo} alt="" /> : null}
      </span>
      <div className="flex min-w-50 flex-1 flex-col gap-1">
        <strong className="text-base">{service.name[lang]}</strong>
        {service.summary[lang] ? <span className="text-sm text-ink-muted">{service.summary[lang]}</span> : null}
      </div>
      {service.minutes !== null ? <span className="text-sm text-ink-muted">{formatMinutes(service.minutes)}</span> : null}
      <strong className="min-w-14 text-right">{formatEur(service.priceEur, lang)}</strong>
      <Badge tone={service.active ? "confirmed" : "neutral"}>{service.active ? t.bookable : t.notBookable}</Badge>
      <Button variant="quiet" size="sm" onClick={() => onEdit(service)}>
        {t.editService}
      </Button>
    </li>
  );
}

export function ServicesSection() {
  const { t, services, servicesReady } = useAdmin();
  // `null` = closed, "new" = adding, otherwise the service being edited.
  const [editing, setEditing] = useState<ServiceRecord | "new" | null>(null);

  return (
    <>
      <Panel className="animate-rise">
        <div className="flex justify-end">
          <Button size="sm" onClick={() => setEditing("new")}>
            <PlusIcon />
            {t.addService}
          </Button>
        </div>
        {servicesReady ? (
          <ul>
            {services.map((service) => (
              <ServiceRow key={service.id} service={service} onEdit={setEditing} />
            ))}
          </ul>
        ) : (
          <SkeletonGroup label={t.loading}>
            <ServicesSkeleton />
          </SkeletonGroup>
        )}
        <span className="text-[13px] text-ink-muted">{t.svcNote}</span>
      </Panel>
      {editing ? <ServiceDialog key={editing === "new" ? "new" : editing.id} service={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} /> : null}
    </>
  );
}
