import { BLOCK_MINUTES } from "../../lib/booking/slots";
import { isIntegerBetween } from "../../lib/validation";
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

export async function updateService(env: Env, id: string, patch: Record<string, unknown>, actor: string) {
  const service = await getService(env, id);
  if (!service) throw new Failure("not_found");
  const minutes = patch.minutes ?? service.minutes;
  const price = patch.priceEur ?? service.priceEur;
  const active = patch.active ?? service.active;
  const valid = isIntegerBetween(minutes, BLOCK_MINUTES, 240) && minutes % BLOCK_MINUTES === 0 && isIntegerBetween(price, 0, 1000) && typeof active === "boolean";
  if (!valid) throw new Failure("invalid");
  await env.DB.batch([
    env.DB.prepare("UPDATE services SET minutes = ?2, price_eur = ?3, active = ?4 WHERE id = ?1").bind(id, minutes, price, active ? 1 : 0),
    auditStatement(env, actor, `Shërbimi u ndryshua: ${service.name.sq}`, `Service changed: ${service.name.en}`),
  ]);
  return (await getService(env, id))!;
}
