import type { ServiceInput } from "../api/types";
import { isIntegerBetween } from "../validation";
import { BLOCK_MINUTES } from "./slots";

export const SERVICE_NAME_MAX = 80;
export const SERVICE_SUMMARY_MAX = 160;

const text = (value: unknown, max: number) => (typeof value === "string" && value.trim().length <= max ? value.trim() : null);
const both = (value: unknown, min: number, max: number) => {
  const pair = (value ?? {}) as Record<string, unknown>;
  const sq = text(pair.sq, max);
  const en = text(pair.en, max);
  return sq !== null && en !== null && sq.length >= min && en.length >= min ? { sq, en } : null;
};

/**
 * Checks and tidies a service sent from the dashboard. Takes untrusted input,
 * so the server uses it on the request body; returns null when anything is wrong.
 */
export function parseServiceInput(value: unknown): ServiceInput | null {
  const input = (value ?? {}) as Record<string, unknown>;
  const name = both(input.name, 2, SERVICE_NAME_MAX);
  const summary = both(input.summary, 0, SERVICE_SUMMARY_MAX);
  const { minutes, priceEur, active } = input;
  if (!name || !summary || typeof active !== "boolean") return null;
  if (!isIntegerBetween(minutes, BLOCK_MINUTES, 240) || minutes % BLOCK_MINUTES !== 0 || !isIntegerBetween(priceEur, 0, 1000)) return null;
  return { name, summary, minutes, priceEur, active };
}

/** A short, unique id for a new service, made from its English name: "Dry needling" → "dry-needling". */
export function serviceId(name: string, taken: readonly string[]) {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "service";
  let id = base;
  for (let n = 2; taken.includes(id); n++) id = `${base}-${n}`;
  return id;
}
