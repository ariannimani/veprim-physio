import type { ServiceInput } from "../../lib/api/types";
import { parseServiceInput, serviceId } from "../../lib/booking/services";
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

const columns = (input: ServiceInput) => [input.name.sq, input.name.en, input.summary.sq, input.summary.en, input.minutes, input.priceEur, input.active ? 1 : 0];

export async function createService(env: Env, body: unknown, actor: string) {
  const input = parseServiceInput(body);
  if (!input) throw new Failure("invalid");
  const { results } = await env.DB.prepare("SELECT id FROM services").all<{ id: string }>();
  const id = serviceId(input.name.en, results.map((row) => row.id));
  await env.DB.batch([
    // New services go to the end of the list.
    env.DB.prepare("INSERT INTO services (id, name_sq, name_en, summary_sq, summary_en, minutes, price_eur, active, sort) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, (SELECT COALESCE(MAX(sort), 0) + 1 FROM services))").bind(id, ...columns(input)),
    auditStatement(env, actor, `Shërbim i ri: ${input.name.sq}`, `Service added: ${input.name.en}`),
  ]);
  return (await getService(env, id))!;
}

export async function updateService(env: Env, id: string, body: unknown, actor: string) {
  if (!(await getService(env, id))) throw new Failure("not_found");
  const input = parseServiceInput(body);
  if (!input) throw new Failure("invalid");
  await env.DB.batch([
    env.DB.prepare("UPDATE services SET name_sq = ?2, name_en = ?3, summary_sq = ?4, summary_en = ?5, minutes = ?6, price_eur = ?7, active = ?8 WHERE id = ?1").bind(id, ...columns(input)),
    auditStatement(env, actor, `Shërbimi u ndryshua: ${input.name.sq}`, `Service changed: ${input.name.en}`),
  ]);
  return (await getService(env, id))!;
}
