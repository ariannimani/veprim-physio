"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select } from "@/components/ui/field";
import { TimeSlots, type TimeSlot } from "@/components/ui/time-slots";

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
          <Field label="Date">{(ids) => <Input {...ids} type="date" defaultValue="2026-12-09" />}</Field>
          <Field label="Time">
            {(ids) => (
              <Select {...ids} defaultValue="10:00">
                <option>09:00</option>
                <option>10:00</option>
                <option>11:00</option>
              </Select>
            )}
          </Field>
        </div>
        <Field label="Payment">
          {(ids) => (
            <Select {...ids}>
              <option>Pay at clinic (unpaid)</option>
              <option>Paid at clinic</option>
            </Select>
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
