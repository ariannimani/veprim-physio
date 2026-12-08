import type { ComponentProps, Ref } from "react";
import { Field, Input } from "@/components/ui/field";
import type { BookingCopy } from "@/data/booking";
import { Panel } from "./parts";
import { invalidPatientFields, type PatientDetails } from "./patient";

type PatientFieldProps = Pick<ComponentProps<"input">, "type" | "autoComplete" | "maxLength" | "placeholder"> & {
  label: string;
  error: string | undefined;
  value: string;
  onValue: (value: string) => void;
};

function PatientField({ label, error, value, onValue, ...input }: PatientFieldProps) {
  return (
    <Field label={label} error={error}>
      {(ids) => <Input {...ids} {...input} value={value} onChange={(e) => onValue(e.target.value)} />}
    </Field>
  );
}

type DetailsStepProps = {
  t: BookingCopy;
  headingRef: Ref<HTMLHeadingElement>;
  patient: PatientDetails;
  onPatient: (patient: PatientDetails) => void;
  /** True once Continue was pressed with something missing, so errors may show. */
  tried: boolean;
};

export function DetailsStep({ t, headingRef, patient, onPatient, tried }: DetailsStepProps) {
  const invalid = invalidPatientFields(patient);

  return (
    <Panel title={t.s3} headingRef={headingRef}>
      <p className="type-small -mt-2 text-ink-muted">{t.s3note}</p>
      <div className="flex max-w-120 flex-col gap-4">
        <PatientField label={t.name} error={tried && invalid.name ? t.eName : undefined} autoComplete="name" maxLength={80} value={patient.name} onValue={(name) => onPatient({ ...patient, name })} />
        <PatientField
          label="Email"
          error={tried && invalid.email ? t.eEmail : undefined}
          type="email"
          autoComplete="email"
          maxLength={120}
          placeholder={t.emailPh}
          value={patient.email}
          onValue={(email) => onPatient({ ...patient, email })}
        />
        <PatientField
          label={t.phone}
          error={tried && invalid.phone ? t.ePhone : undefined}
          type="tel"
          autoComplete="tel"
          maxLength={20}
          placeholder="+383 4X XXX XXX"
          value={patient.phone}
          onValue={(phone) => onPatient({ ...patient, phone })}
        />
      </div>
    </Panel>
  );
}
