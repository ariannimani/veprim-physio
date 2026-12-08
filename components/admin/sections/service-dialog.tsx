"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { Select } from "@/components/ui/select";
import { api, type ServiceRecord, type ServiceTone } from "@/lib/api";
import { PHOTO_ALT_MAX, SERVICE_DESCRIPTION_MAX, SERVICE_NAME_MAX, SERVICE_SUMMARY_MAX, parseServiceInput } from "@/lib/booking/services";
import { BLOCK_MINUTES } from "@/lib/booking/slots";
import { FieldRow } from "../appointment-dialogs/fields";
import { useAdmin } from "../context";
import { ServicePhotoField, type PhotoChange } from "./service-photo-field";

type Form = {
  nameSq: string;
  nameEn: string;
  summarySq: string;
  summaryEn: string;
  descSq: string;
  descEn: string;
  altSq: string;
  altEn: string;
  tone: ServiceTone;
  featured: boolean;
  minutes: string;
  price: string;
  active: boolean;
};

const blank: Form = { nameSq: "", nameEn: "", summarySq: "", summaryEn: "", descSq: "", descEn: "", altSq: "", altEn: "", tone: "sand", featured: false, minutes: "45", price: "", active: true };
const fromService = (s: ServiceRecord): Form => ({
  nameSq: s.name.sq,
  nameEn: s.name.en,
  summarySq: s.summary.sq,
  summaryEn: s.summary.en,
  descSq: s.description.sq,
  descEn: s.description.en,
  altSq: s.photoAlt.sq,
  altEn: s.photoAlt.en,
  tone: s.tone,
  featured: s.featured,
  minutes: s.minutes === null ? "" : String(s.minutes),
  price: String(s.priceEur),
  active: s.active,
});
const toInput = (f: Form) =>
  parseServiceInput({
    name: { sq: f.nameSq, en: f.nameEn },
    summary: { sq: f.summarySq, en: f.summaryEn },
    description: { sq: f.descSq, en: f.descEn },
    photoAlt: { sq: f.altSq, en: f.altEn },
    tone: f.tone,
    featured: f.featured,
    // Empty: no duration (bookings then take the default length).
    minutes: f.minutes.trim() === "" ? null : Number(f.minutes),
    priceEur: f.price.trim() === "" ? NaN : Number(f.price),
    active: f.active,
  });
const nameOk = (value: string) => value.trim().length >= 2;
const altOk = (value: string) => value.trim().length >= 3;

type TextFieldProps = { label: string; value: string; max: number; error?: string; hint?: string; multiline?: boolean; onChange: (value: string) => void };

function TextField({ label, value, max, error, hint, multiline = false, onChange }: TextFieldProps) {
  return (
    <Field label={label} error={error} hint={hint}>
      {(ids) =>
        multiline ? (
          <Textarea {...ids} maxLength={max} value={value} onChange={(e) => onChange(e.target.value)} />
        ) : (
          <Input {...ids} autoComplete="off" maxLength={max} value={value} onChange={(e) => onChange(e.target.value)} />
        )
      }
    </Field>
  );
}

type NumberFieldProps = { label: string; hint?: string; value: string; min: number; max: number; step: number; onChange: (value: string) => void };

function NumberField({ label, hint, value, min, max, step, onChange }: NumberFieldProps) {
  return (
    <Field label={label} hint={hint}>
      {(ids) => <Input {...ids} type="number" inputMode="numeric" min={min} max={max} step={step} value={value} onChange={(e) => onChange(e.target.value)} />}
    </Field>
  );
}

/** Adds a service, or edits `service` when one is given. */
export function ServiceDialog({ service, onClose }: { service?: ServiceRecord; onClose: () => void }) {
  const { t, lang, servicesChanged } = useAdmin();
  const [form, setForm] = useState<Form>(service ? fromService(service) : blank);
  // The service as last saved. A new one gets its record on the first save, so trying again after a failed upload does not add it twice.
  const [saved, setSaved] = useState<ServiceRecord | undefined>(service);
  const [photo, setPhoto] = useState<PhotoChange>({ kind: "keep" });
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const set = (patch: Partial<Form>) => setForm({ ...form, ...patch });
  const namesBad = tried && !(nameOk(form.nameSq) && nameOk(form.nameEn));
  const hasPhoto = photo.kind === "new" || (photo.kind === "keep" && !!saved?.photo);
  // A photo must be described for screen readers in both languages.
  const altBad = tried && hasPhoto && !(altOk(form.altSq) && altOk(form.altEn));

  async function save() {
    setTried(true);
    setFailed(null);
    const input = toInput(form);
    if (!input || (hasPhoto && !(altOk(form.altSq) && altOk(form.altEn)))) return;
    setBusy(true);
    let record = saved;
    try {
      record = await (record ? api.updateService(record.id, input) : api.createService(input));
      setSaved(record);
    } catch {
      setFailed(t.saveError);
      setBusy(false);
      return;
    }
    try {
      if (photo.kind === "new") await api.uploadServicePhoto(record.id, photo.blob);
      if (photo.kind === "remove" && record.photo) await api.removeServicePhoto(record.id);
      if (photo.kind === "new") URL.revokeObjectURL(photo.preview);
      servicesChanged();
      onClose();
    } catch {
      // The text and prices are saved; only the photo needs another try.
      servicesChanged();
      setFailed(t.ePhotoUpload);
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
      <TextField label={t.summarySq} hint={t.summaryHint} value={form.summarySq} max={SERVICE_SUMMARY_MAX} onChange={(summarySq) => set({ summarySq })} />
      <TextField label={t.summaryEn} hint={t.summaryHint} value={form.summaryEn} max={SERVICE_SUMMARY_MAX} onChange={(summaryEn) => set({ summaryEn })} />
      <TextField label={t.descSq} hint={t.descHint} multiline value={form.descSq} max={SERVICE_DESCRIPTION_MAX} onChange={(descSq) => set({ descSq })} />
      <TextField label={t.descEn} hint={t.descHint} multiline value={form.descEn} max={SERVICE_DESCRIPTION_MAX} onChange={(descEn) => set({ descEn })} />

      <div className="flex flex-col gap-4 border-t border-line pt-4">
        <ServicePhotoField current={saved?.photo ?? null} change={photo} onChange={setPhoto} tone={form.tone} alt={(lang === "sq" ? form.altSq : form.altEn) || form.nameSq} />
        {hasPhoto ? (
          <>
            <TextField label={t.altSq} hint={t.altHint} value={form.altSq} max={PHOTO_ALT_MAX} error={altBad && !altOk(form.altSq) ? t.eAlt : undefined} onChange={(altSq) => set({ altSq })} />
            <TextField label={t.altEn} hint={t.altHint} value={form.altEn} max={PHOTO_ALT_MAX} error={altBad && !altOk(form.altEn) ? t.eAlt : undefined} onChange={(altEn) => set({ altEn })} />
          </>
        ) : null}
        <Field label={t.tone}>
          {(ids) => (
            <Select
              {...ids}
              value={form.tone}
              onChange={(tone) => set({ tone })}
              options={[
                { value: "sand", label: t.toneSand },
                { value: "teal", label: t.toneTeal },
              ]}
            />
          )}
        </Field>
      </div>

      <FieldRow>
        <NumberField label={t.durationMin} hint={t.durationHint} value={form.minutes} min={BLOCK_MINUTES} max={240} step={BLOCK_MINUTES} onChange={(minutes) => set({ minutes })} />
        <NumberField label={t.priceEur} value={form.price} min={0} max={1000} step={1} onChange={(price) => set({ price })} />
      </FieldRow>
      <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-semibold">
        <input type="checkbox" className="size-5 accent-action" checked={form.active} onChange={(e) => set({ active: e.target.checked })} />
        {t.bookable}
      </label>
      <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-semibold">
        <input type="checkbox" className="size-5 accent-action" checked={form.featured} onChange={(e) => set({ featured: e.target.checked })} />
        {t.featuredLabel}
      </label>
      {tried && !namesBad && !toInput(form) ? <Notice tone="error">{t.eService}</Notice> : null}
      {failed ? <Notice tone="error">{failed}</Notice> : null}
    </Dialog>
  );
}
