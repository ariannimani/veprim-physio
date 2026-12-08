import { isEmail, isName, isPhone } from "@/lib/validation";

export type PatientDetails = { name: string; email: string; phone: string };

/** Which of the patient's details would be rejected, field by field. */
export function invalidPatientFields(patient: PatientDetails) {
  return { name: !isName(patient.name), email: !isEmail(patient.email), phone: !isPhone(patient.phone) };
}
