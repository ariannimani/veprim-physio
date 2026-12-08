"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DateInput } from "@/components/ui/date-input";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { TimeSlots, type TimeSlot } from "@/components/ui/time-slots";
import type { Locale } from "@/lib/i18n";

const slots: TimeSlot[] = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "14:00", "14:30"].map((time, i) => ({
  time,
  available: i !== 1 && i !== 6,
}));

export function TimeSlotsDemo() {
  const [value, setValue] = useState<string | null>("10:00");
  return <TimeSlots slots={slots} value={value} onChange={setValue} label="Times" takenLabel="taken" className="max-w-80" />;
}

export function DialogDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open dialog</Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="New appointment"
        closeLabel="Close"
        footer={
          <>
            <Button variant="quiet" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={() => setOpen(false)}>
              Save appointment
            </Button>
          </>
        }
      >
        <Field label="Full name">{(ids) => <Input {...ids} autoComplete="off" />}</Field>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))] gap-3">
          <Field label="Date">{(ids) => <DateInputDemo {...ids} lang="en" />}</Field>
          <Field label="Time">
            {(ids) => (
              <SelectDemo {...ids} choices={["09:00", "10:00", "11:00"]} initial="10:00" />
            )}
          </Field>
        </div>
        <Field label="Payment">
          {(ids) => (
            <SelectDemo {...ids} choices={["Pay at clinic (unpaid)", "Paid at clinic"]} />
          )}
        </Field>
        <Field label="Notes for staff" hint="Scheduling notes only. No diagnoses or medical history.">
          {(ids) => <Input {...ids} />}
        </Field>
        <Field label="Phone" error="Enter a phone number with at least 8 digits.">
          {(ids) => <Input {...ids} type="tel" defaultValue="+383" />}
        </Field>
      </Dialog>
    </>
  );
}

/** The site's dropdown with sample choices. It holds its own value, so it also works on the server-rendered style guide. */
export function SelectDemo({ choices, initial, ...ids }: { choices: string[]; initial?: string; id: string }) {
  const [value, setValue] = useState(initial ?? choices[0]);
  return <Select {...ids} value={value} onChange={setValue} options={choices.map((choice) => ({ value: choice, label: choice }))} />;
}

export function DateInputDemo({ lang, ...ids }: { lang: Locale; id: string }) {
  const [value, setValue] = useState("2026-12-09");
  return (
    <DateInput
      {...ids}
      lang={lang}
      value={value}
      onChange={setValue}
      labels={lang === "sq" ? { prev: "Muaji i kaluar", next: "Muaji tjetër", today: "Sot", placeholder: "Zgjidhni datën" } : { prev: "Previous month", next: "Next month", today: "Today", placeholder: "Choose a date" }}
    />
  );
}
