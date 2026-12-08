import type { Doctor, DoctorColor, DoctorInput } from "../api/types";

export const DOCTOR_NAME_MAX = 80;

/**
 * The colours staff can give doctors. `strong` marks borders and dots (at
 * least 3:1 against white); `soft` is a background dark text stays readable
 * on. Names are for screen readers and the colour picker.
 */
export const doctorPalette: Record<DoctorColor, { strong: string; soft: string; name: { sq: string; en: string } }> = {
  teal: { strong: "#007f86", soft: "#d3e8e8", name: { sq: "Gurkali", en: "Teal" } },
  blue: { strong: "#2f5fb3", soft: "#dde6f6", name: { sq: "Blu", en: "Blue" } },
  violet: { strong: "#6b4fb0", soft: "#e7e0f5", name: { sq: "Vjollcë", en: "Violet" } },
  rose: { strong: "#b23a64", soft: "#f6dfe7", name: { sq: "Rozë", en: "Rose" } },
  orange: { strong: "#b35a14", soft: "#f7e4d2", name: { sq: "Portokalli", en: "Orange" } },
  green: { strong: "#3d7a2e", soft: "#dfeed8", name: { sq: "Jeshile", en: "Green" } },
  slate: { strong: "#4a5a66", soft: "#e3e7ea", name: { sq: "Gri", en: "Grey" } },
  gold: { strong: "#8a6d0b", soft: "#f3ebcc", name: { sq: "Ari", en: "Gold" } },
};

export const doctorColors = Object.keys(doctorPalette) as DoctorColor[];

const isDoctorColor = (value: unknown): value is DoctorColor => typeof value === "string" && value in doctorPalette;

/** The first colour no doctor has yet, so a new doctor stands out; the first one if all are taken. */
export const nextDoctorColor = (doctors: Doctor[]) => doctorColors.find((c) => !doctors.some((d) => d.color === c)) ?? doctorColors[0];

/** The doctor form's input as the server accepts it, or null. Shared by the server and the demo. */
export function parseDoctorInput(raw: unknown): DoctorInput | null {
  if (typeof raw !== "object" || raw === null) return null;
  const { name, active, color } = raw as Record<string, unknown>;
  if (typeof name !== "string" || typeof active !== "boolean" || !isDoctorColor(color)) return null;
  const trimmed = name.trim().replace(/\s+/g, " ");
  if (trimmed.length < 2 || trimmed.length > DOCTOR_NAME_MAX) return null;
  return { name: trimmed, active, color };
}

/** The main doctor first, then active ones, then by name. */
export function sortDoctors(doctors: Doctor[]) {
  return [...doctors].sort((a, b) => Number(b.main) - Number(a.main) || Number(b.active) - Number(a.active) || a.name.localeCompare(b.name));
}
