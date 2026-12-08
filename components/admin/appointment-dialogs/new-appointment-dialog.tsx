"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { api, type Appointment, type ServiceRecord } from "@/lib/api";
import { clinicNow, isDateKey } from "@/lib/dates";
import { formatEur, formatMinutes } from "@/lib/format";
import { isEmail, isName, isPhone } from "@/lib/validation";
import { useAdmin } from "../context";
import { DateField, FieldRow, TimeField } from "./fields";
import { errorText, useStaffSlots } from "./use-staff-slots";

function ServiceOption({ service }: { service: ServiceRecord }) {
  const { lang } = useAdmin();
  return (
    <option value={service.id}>
      {service.name[lang]} · {formatMinutes(service.minutes)} · {formatEur(service.priceEur, lang)}
    </option>
  );
}

export function NewAppointmentDialog({ initialDate, onClose, onCreated }: { initialDate?: string; onClose: () => void; onCreated: (appointment: Appointment) => void }) {
  const { t, services, changed } = useAdmin();
  const [startDate] = useState(() => initialDate ?? clinicNow().date);
  const [form, setForm] = useState({ name: "", phone: "", email: "", serviceId: services[0]?.id ?? "", date: startDate, time: "", payment: "clinic" as "clinic" | "paid" });
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { slots, load } = useStaffSlots();

  useEffect(() => {
    // Loads the free times for the first service and date when the dialog opens.
    if (form.serviceId) void load(form.serviceId, form.date);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const nameBad = tried && !isName(form.name);
  const phoneBad = tried && !isPhone(form.phone);
  const emailBad = tried && form.email.trim() !== "" && !isEmail(form.email);
  const dateBad = tried && !isDateKey(form.date);
  const timeBad = tried && !form.time;

  async function save() {
    setTried(true);
    setError(null);
    if (!isName(form.name) || !isPhone(form.phone) || (form.email.trim() !== "" && !isEmail(form.email)) || !isDateKey(form.date) || !form.time) return;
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
      <Field label={t.fullName} error={nameBad ? t.ePatient : undefined}>
        {(ids) => <Input {...ids} autoComplete="off" maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />}
      </Field>
      <FieldRow>
        <Field label={t.phone} error={phoneBad ? t.ePatient : undefined}>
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
            onChange={(e) => {
              setForm({ ...form, serviceId: e.target.value, time: "" });
              void load(e.target.value, form.date);
            }}
          >
            {services.map((service) => (
              <ServiceOption key={service.id} service={service} />
            ))}
          </Select>
        )}
      </Field>
      <FieldRow>
        <DateField
          value={form.date}
          error={dateBad ? t.eDate : undefined}
          onChange={(date) => {
            setForm({ ...form, date, time: "" });
            void load(form.serviceId, date);
          }}
        />
        <TimeField slots={slots} value={form.time} error={timeBad ? (slots && !slots.some((s) => s.available) ? t.eClosed : t.eTime) : undefined} onChange={(time) => setForm({ ...form, time })} />
      </FieldRow>
      <Field label={t.payment}>
        {(ids) => (
          <Select {...ids} value={form.payment} onChange={(e) => setForm({ ...form, payment: e.target.value as "clinic" | "paid" })}>
            <option value="clinic">{t.payClinic}</option>
            <option value="paid">{t.payPaid}</option>
          </Select>
        )}
      </Field>
      {error ? <Notice tone="error">{error}</Notice> : null}
    </Dialog>
  );
}
