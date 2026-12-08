"use client";

import { useState } from "react";
import { Input } from "@/components/ui/field";
import { api, type ServiceRecord } from "@/lib/api";
import { BLOCK_MINUTES } from "@/lib/booking/slots";
import { useAdmin } from "../context";
import { ErrorText, Panel } from "../parts";

type NumberFieldProps = { label: string; unit: string; min: number; max: number; step: number; value: string; onChange: (value: string) => void; onCommit: () => void };

/** A small number input that saves when the field is left. */
function NumberField({ label, unit, min, max, step, value, onChange, onCommit }: NumberFieldProps) {
  return (
    <label className="flex items-center gap-2 text-sm text-ink-muted">
      {label}
      <Input type="number" inputMode="numeric" min={min} max={max} step={step} className="min-h-11 w-24 px-3 py-2" value={value} onChange={(e) => onChange(e.target.value)} onBlur={onCommit} />
      {unit}
    </label>
  );
}

function ServiceRow({ service }: { service: ServiceRecord }) {
  const { t, lang, changed } = useAdmin();
  const [minutes, setMinutes] = useState(String(service.minutes));
  const [price, setPrice] = useState(String(service.priceEur));
  const [error, setError] = useState<string | null>(null);

  async function save(patch: Parameters<typeof api.updateService>[1]) {
    setError(null);
    try {
      await api.updateService(service.id, patch);
      changed();
    } catch {
      setError(t.eService);
    }
  }

  function commitNumber(field: "minutes" | "priceEur", raw: string, previous: number) {
    const value = Number(raw);
    if (value === previous) return;
    const valid = Number.isInteger(value) && (field === "minutes" ? value >= BLOCK_MINUTES && value <= 240 && value % BLOCK_MINUTES === 0 : value >= 0 && value <= 1000);
    if (!valid) return setError(t.eService);
    void save({ [field]: value });
  }

  return (
    <li className="flex flex-col gap-3 border-b border-line py-4 last:border-b-0">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <strong className="min-w-50 flex-1 text-base">{service.name[lang]}</strong>
        <NumberField label={t.duration} unit="min" min={BLOCK_MINUTES} max={240} step={BLOCK_MINUTES} value={minutes} onChange={setMinutes} onCommit={() => commitNumber("minutes", minutes, service.minutes)} />
        <NumberField label={t.price} unit="EUR" min={0} max={1000} step={1} value={price} onChange={setPrice} onCommit={() => commitNumber("priceEur", price, service.priceEur)} />
        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-semibold">
          <input type="checkbox" className="size-5 accent-action" checked={service.active} onChange={(e) => save({ active: e.target.checked })} />
          {t.bookable}
        </label>
      </div>
      {error ? <ErrorText>{error}</ErrorText> : null}
    </li>
  );
}

export function ServicesSection() {
  const { t, services } = useAdmin();
  return (
    <Panel className="animate-rise">
      <ul>
        {services.map((service) => (
          <ServiceRow key={service.id} service={service} />
        ))}
      </ul>
      <span className="text-[13px] text-ink-muted">{t.svcNote}</span>
    </Panel>
  );
}
