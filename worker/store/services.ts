import type { ServiceInput } from "../../lib/api/types";
import { DEFAULT_SERVICE_MINUTES, PHOTO_MAX_BYTES, parseServiceInput, serviceId, sniffPhoto } from "../../lib/booking/services";
import { Failure, type Env } from "../http";
import { auditStatement } from "./audit";
import { toService, type ServiceRow } from "./rows";

export async function listServices(env: Env, onlyActive: boolean) {
  const { results } = await env.DB.prepare(`SELECT * FROM services ${onlyActive ? "WHERE active = 1" : ""} ORDER BY sort, id`).all<ServiceRow>();
  return results.map(toService);
}

export async function getService(env: Env, id: string) {
  const row = await env.DB.prepare("SELECT * FROM services WHERE id = ?1").bind(id).first<ServiceRow>();
  return row ? toService(row) : null;
}

// The order matches ?2 … ?15 in the statements below.
const columns = (input: ServiceInput) => [
  input.name.sq,
  input.name.en,
  input.summary.sq,
  input.summary.en,
  // No duration: store the default booking length and flag it as unset (migration 0004).
  input.minutes ?? DEFAULT_SERVICE_MINUTES,
  input.priceEur,
  input.active ? 1 : 0,
  input.description.sq,
  input.description.en,
  input.photoAlt.sq,
  input.photoAlt.en,
  input.tone,
  input.featured ? 1 : 0,
  input.minutes === null ? 1 : 0,
];

export async function createService(env: Env, body: unknown, actor: string) {
  const input = parseServiceInput(body);
  if (!input) throw new Failure("invalid");
  const { results } = await env.DB.prepare("SELECT id FROM services").all<{ id: string }>();
  const id = serviceId(input.name.en, results.map((row) => row.id));
  await env.DB.batch([
    // New services go to the end of the list.
    env.DB.prepare(
      `INSERT INTO services (id, name_sq, name_en, summary_sq, summary_en, minutes, price_eur, active, description_sq, description_en, photo_alt_sq, photo_alt_en, tone, featured, minutes_unset, sort)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, (SELECT COALESCE(MAX(sort), 0) + 1 FROM services))`,
    ).bind(id, ...columns(input)),
    auditStatement(env, actor, `Shërbim i ri: ${input.name.sq}`, `Service added: ${input.name.en}`),
  ]);
  return (await getService(env, id))!;
}

export async function updateService(env: Env, id: string, body: unknown, actor: string) {
  if (!(await getService(env, id))) throw new Failure("not_found");
  const input = parseServiceInput(body);
  if (!input) throw new Failure("invalid");
  await env.DB.batch([
    env.DB.prepare(
      `UPDATE services SET name_sq = ?2, name_en = ?3, summary_sq = ?4, summary_en = ?5, minutes = ?6, price_eur = ?7, active = ?8,
         description_sq = ?9, description_en = ?10, photo_alt_sq = ?11, photo_alt_en = ?12, tone = ?13, featured = ?14, minutes_unset = ?15 WHERE id = ?1`,
    ).bind(id, ...columns(input)),
    auditStatement(env, actor, `Shërbimi u ndryshua: ${input.name.sq}`, `Service changed: ${input.name.en}`),
  ]);
  return (await getService(env, id))!;
}

/** Uploaded photos are served from here; anything else in `photo` is a file of the site itself. */
export const PHOTO_PATH = "/api/photos/";

/** Deletes an uploaded photo from R2. Photos of the site itself (/photos/…) are left alone. */
async function deleteUpload(env: Env, photo: string | null) {
  if (photo?.startsWith(PHOTO_PATH)) await env.PHOTOS.delete(photo.slice(PHOTO_PATH.length));
}

/**
 * Stores a new photo for a service in R2 and points the service at it. The
 * bytes must really be a JPEG, PNG or WebP image (checked from their first
 * bytes, not the claimed type) and at most PHOTO_MAX_BYTES. Each upload gets
 * a new name, so the address can be cached for good and a replaced photo is
 * never served stale.
 */
export async function setServicePhoto(env: Env, id: string, request: Request, actor: string) {
  const service = await getService(env, id);
  if (!service) throw new Failure("not_found");
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > PHOTO_MAX_BYTES) throw new Failure("invalid");
  const bytes = new Uint8Array(await request.arrayBuffer());
  const kind = bytes.byteLength <= PHOTO_MAX_BYTES ? sniffPhoto(bytes) : null;
  if (!kind) throw new Failure("invalid");

  const key = `services/${id}/${crypto.randomUUID()}.${kind.ext}`;
  await env.PHOTOS.put(key, bytes, { httpMetadata: { contentType: kind.type } });
  await env.DB.batch([
    env.DB.prepare("UPDATE services SET photo = ?2 WHERE id = ?1").bind(id, PHOTO_PATH + key),
    auditStatement(env, actor, `Foto e re për shërbimin: ${service.name.sq}`, `New photo for service: ${service.name.en}`),
  ]);
  await deleteUpload(env, service.photo);
  return (await getService(env, id))!;
}

export async function removeServicePhoto(env: Env, id: string, actor: string) {
  const service = await getService(env, id);
  if (!service) throw new Failure("not_found");
  await env.DB.batch([
    env.DB.prepare("UPDATE services SET photo = NULL WHERE id = ?1").bind(id),
    auditStatement(env, actor, `Foto u hoq nga shërbimi: ${service.name.sq}`, `Photo removed from service: ${service.name.en}`),
  ]);
  await deleteUpload(env, service.photo);
  return (await getService(env, id))!;
}

/** Serves an uploaded photo. Its name never changes once written, so browsers and Cloudflare may keep it for a year. */
export async function servePhoto(env: Env, key: string) {
  const object = key.startsWith("services/") ? await env.PHOTOS.get(key) : null;
  if (!object) throw new Failure("not_found");
  return new Response(object.body, {
    headers: {
      "content-type": object.httpMetadata?.contentType ?? "application/octet-stream",
      "cache-control": "public, max-age=31536000, immutable",
      "x-content-type-options": "nosniff",
      etag: object.httpEtag,
    },
  });
}
