"use client";

import type { ReactNode } from "react";
import { Field, Input, Select } from "@/components/ui/field";
import type { Slot } from "@/lib/booking/slots";
import { useAdmin } from "../context";

/** Two fields side by side, stacking when the dialog is narrow. */
export function FieldRow({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))] gap-3">{children}</div>;
}

function TimeOption({ slot }: { slot: Slot }) {
  return <option>{slot.time}</option>;
}

export function TimeSelect({ slots, value, onChange, ...ids }: { slots: Slot[] | null; value: string; onChange: (time: string) => void; id: string }) {
  const { t } = useAdmin();
  const free = slots?.filter((slot) => slot.available) ?? [];
  return (
    <Select {...ids} value={value} onChange={(e) => onChange(e.target.value)} disabled={!slots || free.length === 0}>
      {slots === null ? <option value="">{t.loading}…</option> : null}
      {slots !== null && free.length === 0 ? <option value="">{t.noTimes}</option> : null}
      {slots !== null && free.length > 0 && !free.some((slot) => slot.time === value) ? <option value="">{t.eTime}</option> : null}
      {free.map((slot) => (
        <TimeOption key={slot.time} slot={slot} />
      ))}
    </Select>
  );
}

export function DateField({ value, error, onChange }: { value: string; error?: string; onChange: (date: string) => void }) {
  const { t } = useAdmin();
  return (
    <Field label={t.date} error={error}>
      {(ids) => <Input {...ids} type="date" value={value} onChange={(e) => onChange(e.target.value)} />}
    </Field>
  );
}

export function TimeField({ slots, value, error, onChange }: { slots: Slot[] | null; value: string; error?: string; onChange: (time: string) => void }) {
  const { t } = useAdmin();
  return (
    <Field label={t.time} error={error}>
      {(ids) => <TimeSelect {...ids} slots={slots} value={value} onChange={onChange} />}
    </Field>
  );
}
