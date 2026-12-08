import type { ServiceInput } from "../api/types";
import { isIntegerBetween } from "../validation";
import { BLOCK_MINUTES, SLOT_STEP_MINUTES } from "./slots";

/** How long a booking takes when its service has no duration set: one slot. */
export const DEFAULT_SERVICE_MINUTES = SLOT_STEP_MINUTES;

/** The time a booking for this service blocks in the calendar. */
export const bookingMinutes = (service: { minutes: number | null }) => service.minutes ?? DEFAULT_SERVICE_MINUTES;

export const SERVICE_NAME_MAX = 80;
export const SERVICE_SUMMARY_MAX = 160;
export const SERVICE_DESCRIPTION_MAX = 400;
export const PHOTO_ALT_MAX = 120;

/** Largest photo the server accepts. Photos are resized in the browser first, so a real one is far smaller. */
export const PHOTO_MAX_BYTES = 1_500_000;
/** Longest side of an uploaded photo, in pixels: sharp on a wide card on a high-density screen. */
export const PHOTO_MAX_SIDE = 1600;

const photoTypes = [
  { type: "image/jpeg", ext: "jpg", magic: [0xff, 0xd8, 0xff] },
  { type: "image/png", ext: "png", magic: [0x89, 0x50, 0x4e, 0x47] },
  { type: "image/webp", ext: "webp", magic: [0x52, 0x49, 0x46, 0x46] },
] as const;

/**
 * What kind of image these bytes really are, judged by their first bytes and
 * not by the name or the type the sender claims. Null for anything else.
 */
export function sniffPhoto(bytes: Uint8Array) {
  const found = photoTypes.find((t) => t.magic.every((byte, i) => bytes[i] === byte));
  // A WebP file is a RIFF file whose format, at bytes 8–11, is "WEBP".
  if (found?.type === "image/webp" && String.fromCharCode(...bytes.slice(8, 12)) !== "WEBP") return null;
  return found ? { type: found.type, ext: found.ext } : null;
}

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
  const description = both(input.description, 0, SERVICE_DESCRIPTION_MAX);
  const photoAlt = both(input.photoAlt, 0, PHOTO_ALT_MAX);
  const { minutes, priceEur, active, featured, tone } = input;
  if (!name || !summary || !description || !photoAlt || typeof active !== "boolean" || typeof featured !== "boolean") return null;
  if (tone !== "sand" && tone !== "teal") return null;
  // No duration (null) is allowed; a given one must fit the 15-minute grid.
  if (minutes !== null && (!isIntegerBetween(minutes, BLOCK_MINUTES, 240) || minutes % BLOCK_MINUTES !== 0)) return null;
  if (!isIntegerBetween(priceEur, 0, 1000)) return null;
  return { name, summary, description, photoAlt, tone, featured, minutes: minutes as number | null, priceEur, active };
}

/** A short, unique id for a new service, made from its English name: "Dry needling" → "dry-needling". */
export function serviceId(name: string, taken: readonly string[]) {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "service";
  let id = base;
  for (let n = 2; taken.includes(id); n++) id = `${base}-${n}`;
  return id;
}
