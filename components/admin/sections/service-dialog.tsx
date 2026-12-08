"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { api, type ServiceRecord } from "@/lib/api";
import { SERVICE_NAME_MAX, SERVICE_SUMMARY_MAX, parseServiceInput } from "@/lib/booking/services";
import { BLOCK_MINUTES } from "@/lib/booking/slots";
import { FieldRow } from "../appointment-dialogs/fields";
import { useAdmin } from "../context";

type Form = { nameSq: string; nameEn: string; summarySq: string; summaryEn: string; minutes: string; price: string; active: boolean };

const blank: Form = { nameSq: "", nameEn: "", summarySq: "", summaryEn: "", minutes: "45", price: "", active: true };
const fromService = (s: ServiceRecord): Form => ({ nameSq: s.name.sq, nameEn: s.name.en, summarySq: s.summary.sq, summaryEn: s.summary.en, minutes: String(s.minutes), price: String(s.priceEur), active: s.active });
const toInput = (f: Form) => parseServiceInput({ name: { sq: f.nameSq, en: f.nameEn }, summary: { sq: f.summarySq, en: f.summaryEn }, minutes: Number(f.minutes), priceEur: f.price.trim() === "" ? NaN : Number(f.price), active: f.active });
const nameOk = (value: string) => value.trim().length >= 2;

type TextFieldProps = { label: string; value: string; max: number; error?: string; onChange: (value: string) => void };

function TextField({ label, value, max, error, onChange }: TextFieldProps) {
  return (
    <Field label={label} error={error}>
      {(ids) => <Input {...ids} autoComplete="off" maxLength={max} value={value} onChange={(e) => onChange(e.target.value)} />}
    </Field>
  );
}

type NumberFieldProps = { label: string; value: string; min: number; max: number; step: number; onChange: (value: string) => void };

function NumberField({ label, value, min, max, step, onChange }: NumberFieldProps) {
  return (
    <Field label={label}>
      {(ids) => <Input {...ids} type="number" inputMode="numeric" min={min} max={max} step={step} value={value} onChange={(e) => onChange(e.target.value)} />}
    </Field>
  );
}

/** Adds a service, or edits `service` when one is given. */
export function ServiceDialog({ service, onClose }: { service?: ServiceRecord; onClose: () => void }) {
  const { t, servicesChanged } = useAdmin();
  const [form, setForm] = useState<Form>(service ? fromService(service) : blank);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const set = (patch: Partial<Form>) => setForm({ ...form, ...patch });
  const namesBad = tried && !(nameOk(form.nameSq) && nameOk(form.nameEn));

  async function save() {
    setTried(true);
    setFailed(false);
    const input = toInput(form);
    if (!input) return;
    setBusy(true);
    try {
      await (service ? api.updateService(service.id, input) : api.createService(input));
      servicesChanged();
      onClose();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title={service ? t.svcEditTitle : t.svcNewTitle}
      closeLabel={t.close}
      footer={
        <>
          <Button variant="quiet" size="sm" onClick={onClose} disabled={busy}>
            {t.cancelBtn}
          </Button>
          <Button size="sm" onClick={save} disabled={busy}>
            {t.saveService}
          </Button>
        </>
      }
    >
      <TextField label={t.nameSq} value={form.nameSq} max={SERVICE_NAME_MAX} error={namesBad && !nameOk(form.nameSq) ? t.eSvcName : undefined} onChange={(nameSq) => set({ nameSq })} />
      <TextField label={t.nameEn} value={form.nameEn} max={SERVICE_NAME_MAX} error={namesBad && !nameOk(form.nameEn) ? t.eSvcName : undefined} onChange={(nameEn) => set({ nameEn })} />
      <TextField label={t.summarySq} value={form.summarySq} max={SERVICE_SUMMARY_MAX} onChange={(summarySq) => set({ summarySq })} />
      <TextField label={t.summaryEn} value={form.summaryEn} max={SERVICE_SUMMARY_MAX} onChange={(summaryEn) => set({ summaryEn })} />
      <FieldRow>
        <NumberField label={t.durationMin} value={form.minutes} min={BLOCK_MINUTES} max={240} step={BLOCK_MINUTES} onChange={(minutes) => set({ minutes })} />
        <NumberField label={t.priceEur} value={form.price} min={0} max={1000} step={1} onChange={(price) => set({ price })} />
      </FieldRow>
      <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-semibold">
        <input type="checkbox" className="size-5 accent-action" checked={form.active} onChange={(e) => set({ active: e.target.checked })} />
        {t.bookable}
      </label>
      {tried && !namesBad && !toInput(form) ? <Notice tone="error">{t.eService}</Notice> : null}
      {failed ? <Notice tone="error">{t.saveError}</Notice> : null}
    </Dialog>
  );
}
