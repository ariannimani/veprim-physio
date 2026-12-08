"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Notice } from "@/components/ui/notice";
import { api, type Appointment } from "@/lib/api";
import { isDateKey } from "@/lib/dates";
import { useAdmin } from "../context";
import { AppointmentFacts } from "./appointment-facts";
import { DateField, FieldRow, TimeField } from "./fields";
import { errorText, useStaffSlots } from "./use-staff-slots";
import { useFreeDays } from "./use-free-days";

export function AppointmentDialog({ appointment: initial, onClose }: { appointment: Appointment; onClose: () => void }) {
  const { t, changed } = useAdmin();
  const [appointment, setAppointment] = useState(initial);
  const [date, setDate] = useState(initial.date);
  const [time, setTime] = useState(initial.time);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const { slots, load } = useStaffSlots(initial.id);
  const free = useFreeDays(initial.serviceId, initial.id);
  const editable = appointment.status !== "cancelled";
  // The appointment's own day can always be picked again, even once it has passed or filled up.
  const freeDays = { ...free, isDisabled: (day: string) => (editable && day === appointment.date ? false : free.isDisabled(day)) };

  useEffect(() => {
    // Loads the free times for the appointment's own day when the dialog opens (a cancelled one needs them to be restored).
    void load(initial.serviceId, initial.date);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function act(work: () => Promise<Appointment>, after?: () => void) {
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      setAppointment(await work());
      after?.();
      changed();
    } catch (e) {
      setError(errorText(e, t));
    } finally {
      setBusy(false);
    }
  }

  const moved = date !== appointment.date || time !== appointment.time;

  return (
    <Dialog
      open
      onClose={onClose}
      title={<span className="text-base font-bold tracking-normal text-ink-label">{appointment.id}</span>}
      closeLabel={t.close}
      footer={
        <>
          {editable && !asking ? (
            <Button variant="danger" size="sm" className="mr-auto" onClick={() => setAsking(true)} disabled={busy}>
              {t.cancelAppt}
            </Button>
          ) : null}
          <Button variant="quiet" size="sm" onClick={onClose}>
            {t.close}
          </Button>
          {appointment.payment === "clinic" && appointment.status === "confirmed" ? (
            <Button variant="secondary" size="sm" onClick={() => act(() => api.markPaid(appointment.id))} disabled={busy}>
              {t.markPaid}
            </Button>
          ) : null}
          {appointment.payment === "refund_due" ? (
            <Button variant="secondary" size="sm" onClick={() => act(() => api.markRefunded(appointment.id))} disabled={busy}>
              {t.markRefunded}
            </Button>
          ) : null}
          {!editable ? (
            <Button size="sm" onClick={() => act(() => api.restore(appointment.id, date, time), () => void load(appointment.serviceId, date))} disabled={busy || !time || !isDateKey(date)}>
              {t.restore}
            </Button>
          ) : null}
          {editable ? (
            <Button size="sm" onClick={() => act(() => api.reschedule(appointment.id, date, time), () => setSaved(true))} disabled={busy || !moved || !time || !isDateKey(date)}>
              {t.saveRs}
            </Button>
          ) : null}
        </>
      }
    >
      <AppointmentFacts appointment={appointment} />

      <div className="flex flex-col gap-3 border-t border-line pt-4">
        <strong>{editable ? t.reschedule : t.restore}</strong>
        {editable ? null : <p className="type-small text-ink-muted">{t.restoreNote}</p>}
        <FieldRow>
          <DateField
            freeDays={freeDays}
            value={date}
            onChange={(value) => {
              setDate(value);
              // Back on its own day, the appointment's own time comes back with it.
              setTime(editable && value === appointment.date ? appointment.time : "");
              setSaved(false);
              setError(null);
              void load(appointment.serviceId, value);
            }}
          />
          <TimeField
            slots={slots}
            // On its own day, a live appointment's time is always offered, even after it has passed.
            current={editable && date === appointment.date ? appointment.time : undefined}
            value={time}
            onChange={(value) => {
              setTime(value);
              setSaved(false);
            }}
          />
        </FieldRow>
        {saved ? (
          <p role="status" className="text-sm font-semibold text-ink-label">
            {t.rsOk}
          </p>
        ) : null}
        </div>

      {error ? <Notice tone="error">{error}</Notice> : null}

      {asking ? (
        <Notice tone="error" className="gap-3">
          {t.cancelAsk}
          <div className="flex flex-wrap gap-2">
            <Button variant="danger" size="sm" onClick={() => act(() => api.cancel(appointment.id), () => setAsking(false))} disabled={busy}>
              {t.cancelYes}
            </Button>
            <Button variant="quiet" size="sm" onClick={() => setAsking(false)} disabled={busy}>
              {t.cancelNo}
            </Button>
          </div>
        </Notice>
      ) : null}
    </Dialog>
  );
}
