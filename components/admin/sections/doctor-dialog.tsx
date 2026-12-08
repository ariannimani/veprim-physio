"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { api, type Doctor, type DoctorColor } from "@/lib/api";
import { DOCTOR_NAME_MAX, doctorColors, doctorPalette, nextDoctorColor, parseDoctorInput } from "@/lib/booking/doctors";
import { useAdmin } from "../context";

/** Adds a doctor, or edits `doctor` when one is given. */
/** Round swatches; each is a radio button, so the keyboard and screen readers handle it as one choice. */
function ColorPicker({ value, onChange }: { value: DoctorColor; onChange: (color: DoctorColor) => void }) {
  const { t, lang } = useAdmin();
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-semibold text-ink">{t.docColor}</legend>
      <div className="flex flex-wrap gap-2">
        {doctorColors.map((color) => (
          <label key={color} title={doctorPalette[color].name[lang]} className="relative flex size-11 cursor-pointer items-center justify-center rounded-full has-checked:ring-2 has-checked:ring-ink has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
            <input type="radio" name="doctor-color" value={color} checked={value === color} onChange={() => onChange(color)} className="sr-only" />
            <span aria-hidden="true" className="size-8 rounded-full border-4" style={{ backgroundColor: doctorPalette[color].soft, borderColor: doctorPalette[color].strong }} />
            <span className="sr-only">{doctorPalette[color].name[lang]}</span>
          </label>
        ))}
      </div>
      <p className="text-[13px] text-ink-muted">{t.docColorHint}</p>
    </fieldset>
  );
}

export function DoctorDialog({ doctor, onClose }: { doctor?: Doctor; onClose: () => void }) {
  const { t, doctors, servicesChanged } = useAdmin();
  const [name, setName] = useState(doctor?.name ?? "");
  // A new doctor starts with a colour nobody has yet.
  const [color, setColor] = useState<DoctorColor>(doctor?.color ?? nextDoctorColor(doctors));
  const [active, setActive] = useState(doctor?.active ?? true);
  const [main, setMain] = useState(doctor?.main ?? false);
  // The doctor as last saved. A new one gets its record on the first save, so trying again does not add it twice.
  const [saved, setSaved] = useState<Doctor | undefined>(doctor);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const input = parseDoctorInput({ name, active, color });
  // The main doctor stays main and active until another doctor is made main.
  const wasMain = !!doctor?.main;

  async function save() {
    setTried(true);
    setFailed(false);
    if (!input) return;
    setBusy(true);
    try {
      let record = await (saved ? api.updateDoctor(saved.id, input) : api.createDoctor(input));
      setSaved(record);
      if (main && !record.main) record = await api.setMainDoctor(record.id);
      servicesChanged();
      onClose();
    } catch {
      servicesChanged();
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title={doctor ? t.docEditTitle : t.docNewTitle}
      closeLabel={t.close}
      footer={
        <>
          <Button variant="quiet" size="sm" onClick={onClose} disabled={busy}>
            {t.cancelBtn}
          </Button>
          <Button size="sm" onClick={save} disabled={busy}>
            {t.saveDoctor}
          </Button>
        </>
      }
    >
      <Field label={t.docName} error={tried && !input ? t.eDocName : undefined}>
        {(ids) => <Input {...ids} autoComplete="off" maxLength={DOCTOR_NAME_MAX} value={name} onChange={(e) => setName(e.target.value)} />}
      </Field>
      <ColorPicker value={color} onChange={setColor} />
      <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-semibold has-disabled:cursor-default has-disabled:opacity-60">
        <input
          type="checkbox"
          className="size-5 accent-action"
          checked={active || main}
          disabled={wasMain || main}
          onChange={(e) => setActive(e.target.checked)}
        />
        {t.docActive}
      </label>
      <div className="flex flex-col gap-1.5">
        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-semibold has-disabled:cursor-default has-disabled:opacity-60">
          <input
            type="checkbox"
            className="size-5 accent-action"
            checked={main}
            disabled={wasMain}
            onChange={(e) => {
              setMain(e.target.checked);
              // The main doctor must be able to take bookings.
              if (e.target.checked) setActive(true);
            }}
          />
          {t.makeMain}
        </label>
        <p className="text-[13px] text-ink-muted">{t.mainHint}</p>
      </div>
      {failed ? <Notice tone="error">{t.saveError}</Notice> : null}
    </Dialog>
  );
}
