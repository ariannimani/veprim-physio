import type { AuditEntry } from "../../lib/api/types";
import type { Env } from "../http";
import { reference } from "./rows";

/** One audit line as a statement, so it can join the batch of the change it describes. */
export function auditStatement(env: Env, actor: string, sq: string, en: string) {
  return env.DB.prepare("INSERT INTO audit_log (at, actor, text_sq, text_en) VALUES (?1, ?2, ?3, ?4)").bind(Date.now(), actor, sq, en);
}

/** An audit line about one appointment: both languages start with its reference. */
export function appointmentAudit(env: Env, actor: string, id: number, sq: string, en: string) {
  return auditStatement(env, actor, `${reference(id)}: ${sq}`, `${reference(id)}: ${en}`);
}

export const audit = (env: Env, actor: string, sq: string, en: string) => auditStatement(env, actor, sq, en).run();

export async function listAudit(env: Env): Promise<AuditEntry[]> {
  const { results } = await env.DB.prepare("SELECT at, text_sq, text_en FROM audit_log ORDER BY id DESC LIMIT 200").all<{ at: number; text_sq: string; text_en: string }>();
  return results.map((row) => ({ at: new Date(row.at).toISOString(), text: { sq: row.text_sq, en: row.text_en } }));
}
