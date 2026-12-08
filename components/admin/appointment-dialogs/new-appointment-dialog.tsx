"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { Notice } from "@/components/ui/notice";
import { api, type Appointment } from "@/lib/api";
import { clinicNow, isDateKey } from "@/lib/dates";
import { formatEur, formatMinutes } from "@/lib/format";
import { isEmail, isName, isPhone } from "@/lib/validation";
import { useAdmin } from "../context";
import { DateField, FieldRow, TimeField } from "./fields";
import { errorText, useStaffSlots } from "./use-staff-slots";
import { useFreeDays } from "./use-free-days";

export function NewAppointmentDialog({ initialDate, onClose, onCreated }: { initialDate?: string; onClose: () => void; onCreated: (appointment: Appointment) => void }) {
  const { t, lang, services, changed } = useAdmin();
  // A day the staff clicked is kept; otherwise the date stays empty until the first day with a free time is found.
  const [form, setForm] = useState({ name: "", phone: "", email: "", serviceId: services[0]?.id ?? "", date: initialDate ?? "", time: "", payment: "clinic" as "clinic" | "paid" });
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { slots, load } = useStaffSlots();
  const freeDays = useFreeDays(form.serviceId);
  /** Set once staff choose a date, so the first-free-day search does not override it. */
  const datePicked = useRef(!!initialDate);
  const search = useRef(0);

  /** Moves the date to the first day with a free time for the service, unless staff chose one. */
  async function goToFirstFree(serviceId: string) {
    const current = ++search.current;
    const today = clinicNow().date;
    const found = await freeDays.firstFree(today, serviceId);
    // A newer search, or a date staff picked meanwhile, wins.
    if (current !== search.current || datePicked.current) return;
    const date = found ?? today;
    setForm((f) => ({ ...f, date, time: "" }));
    void load(serviceId, date);
  }

  useEffect(() => {
    // When the dialog opens: loads the free times for the clicked day, or finds the first day with any.
    if (!form.serviceId) return;
    if (initialDate) void load(form.serviceId, initialDate);
    else void goToFirstFree(form.serviceId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const nameBad = tried && !isName(form.name);
  const phoneBad = tried && form.phone.trim() !== "" && !isPhone(form.phone);
  const emailBad = tried && form.email.trim() !== "" && !isEmail(form.email);
  const dateBad = tried && !isDateKey(form.date);
  const timeBad = tried && !form.time;

  async function save() {
    setTried(true);
    setError(null);
    if (!isName(form.name) || (form.phone.trim() !== "" && !isPhone(form.phone)) || (form.email.trim() !== "" && !isEmail(form.email)) || !isDateKey(form.date) || !form.time) return;
    setBusy(true);
    try {
      const created = await api.createStaffBooking({
        serviceId: form.serviceId,
        date: form.date,
        time: form.time,
        payment: form.payment,
        patient: { name: form.name, phone: form.phone, email: form.email },
      });
      changed();
      onCreated(created);
    } catch (e) {
      setError(errorText(e, t));
      // Someone else may have taken the time meanwhile: show the current list.
      void load(form.serviceId, form.date);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title={t.newTitle}
      closeLabel={t.close}
      footer={
        <>
          <Button variant="quiet" size="sm" onClick={onClose} disabled={busy}>
            {t.cancelBtn}
          </Button>
          <Button size="sm" onClick={save} disabled={busy}>
            {t.saveAppt}
          </Button>
        </>
      }
    >
      <p className="type-small text-ink-muted">{t.newSub}</p>
      <Field label={t.fullName} error={nameBad ? t.eName : undefined}>
        {(ids) => <Input {...ids} autoComplete="off" maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />}
      </Field>
      <FieldRow>
        <Field label={t.phoneOptional} error={phoneBad ? t.ePhoneOptional : undefined}>
          {(ids) => <Input {...ids} type="tel" autoComplete="off" maxLength={20} placeholder="+383 4X XXX XXX" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />}
        </Field>
        <Field label={t.emailOptional} error={emailBad ? t.eEmailOptional : undefined}>
          {(ids) => <Input {...ids} type="email" autoComplete="off" maxLength={120} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />}
        </Field>
      </FieldRow>
      <Field label={t.service}>
        {(ids) => (
          <Select
            {...ids}
            value={form.serviceId}
            options={services.map((service) => ({ value: service.id, label: `${service.name[lang]} · ${formatMinutes(service.minutes)} · ${formatEur(service.priceEur, lang)}` }))}
            onChange={(serviceId) => {
              setForm({ ...form, serviceId, time: "" });
              // A longer service may not fit the day found for the last one.
              if (datePicked.current) void load(serviceId, form.date);
              else void goToFirstFree(serviceId);
            }}
          />
        )}
      </Field>
      <FieldRow>
        <DateField
          freeDays={freeDays}
          value={form.date}
          error={dateBad ? t.eDate : undefined}
          onChange={(date) => {
            datePicked.current = true;
            setForm({ ...form, date, time: "" });
            void load(form.serviceId, date);
          }}
        />
        <TimeField slots={slots} value={form.time} error={timeBad ? (slots && !slots.some((s) => s.available) ? t.eClosed : t.eTime) : undefined} onChange={(time) => setForm({ ...form, time })} />
      </FieldRow>
      <Field label={t.payment}>
        {(ids) => (
          <Select
            {...ids}
            value={form.payment}
            onChange={(payment) => setForm({ ...form, payment })}
            options={[
              { value: "clinic", label: t.payClinic },
              { value: "paid", label: t.payPaid },
            ]}
          />
        )}
      </Field>
      {error ? <Notice tone="error">{error}</Notice> : null}
    </Dialog>
  );
}
