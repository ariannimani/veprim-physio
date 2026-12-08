"use client";

import type { ReactNode } from "react";
import { DateInput } from "@/components/ui/date-input";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import type { Slot } from "@/lib/booking/slots";
import type { DateKey } from "@/lib/dates";
import { useAdmin } from "../context";

/** Two fields side by side, stacking when the dialog is narrow. */
export function FieldRow({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))] gap-3">{children}</div>;
}

type TimeSelectProps = {
  slots: Slot[] | null;
  value: string;
  onChange: (time: string) => void;
  /** The appointment's own time, offered even when it is not free (e.g. it has passed), so editing shows it. */
  current?: string;
  id: string;
};

/** The free start times of a day. While they load, or when there are none, it says so and cannot be opened. */
export function TimeSelect({ slots, value, onChange, current, ...ids }: TimeSelectProps) {
  const { t } = useAdmin();
  const free = slots?.filter((slot) => slot.available).map((slot) => slot.time) ?? [];
  const times = current && slots !== null && !free.includes(current) ? [...free, current].sort() : free;
  const placeholder = slots === null ? `${t.loading}…` : times.length === 0 ? t.noTimes : t.eTime;
  return (
    <Select
      {...ids}
      value={value}
      onChange={onChange}
      options={times.map((time) => ({ value: time, label: time === current && !free.includes(time) ? `${time} (${t.currentTime})` : time }))}
      placeholder={placeholder}
      disabled={times.length === 0}
    />
  );
}

type DateFieldProps = {
  value: string;
  error?: string;
  onChange: (date: string) => void;
  /** Days with no free time for the service, from `useFreeDays`. */
  freeDays?: { isDisabled: (date: DateKey) => boolean; loadMonth: (month: DateKey) => void };
};

export function DateField({ value, error, onChange, freeDays }: DateFieldProps) {
  const { t, lang } = useAdmin();
  return (
    <Field label={t.date} error={error}>
      {(ids) => (
        <DateInput
          {...ids}
          lang={lang}
          value={value}
          onChange={onChange}
          isDisabled={freeDays?.isDisabled}
          onMonthShown={freeDays?.loadMonth}
          labels={{ prev: t.prev, next: t.next, today: t.today, placeholder: t.chooseDate, unavailable: t.noTimes }}
        />
      )}
    </Field>
  );
}

/**
 * Which doctor's diary the appointment goes in. Hidden while the clinic has
 * one doctor, unless the appointment is with someone no longer active.
 * Offers the active doctors, plus `current` (the appointment's own doctor).
 */
export function DoctorField({ value, onChange, current }: { value: string; onChange: (doctorId: string) => void; current?: string }) {
  const { t, doctors } = useAdmin();
  const offered = doctors.filter((d) => d.active || d.id === current);
  if (offered.length < 2) return null;
  return (
    <Field label={t.doctor}>
      {(ids) => (
        <Select
          {...ids}
          value={value}
          onChange={onChange}
          options={offered.map((d) => ({ value: d.id, label: d.active ? d.name : `${d.name} (${t.docInactive})` }))}
        />
      )}
    </Field>
  );
}

export function TimeField({ slots, value, error, onChange, current }: { slots: Slot[] | null; value: string; error?: string; onChange: (time: string) => void; current?: string }) {
  const { t } = useAdmin();
  return (
    <Field label={t.time} error={error}>
      {(ids) => <TimeSelect {...ids} slots={slots} value={value} onChange={onChange} current={current} />}
    </Field>
  );
}
