import type { Doctor } from "../../lib/api/types";
import { parseDoctorInput, sortDoctors } from "../../lib/booking/doctors";
import { Failure, type Env } from "../http";
import { auditStatement } from "./audit";

type DoctorRow = { id: number; name: string; active: number; main: number; color: Doctor["color"] };

const toDoctor = (row: DoctorRow): Doctor => ({ id: String(row.id), name: row.name, main: row.main === 1, active: row.active === 1, color: row.color });

/** "12" → 12. Anything else is not a doctor. */
function doctorKey(id: string) {
  if (!/^\d{1,9}$/.test(id)) throw new Failure("not_found");
  return Number(id);
}

export async function listDoctors(env: Env) {
  const { results } = await env.DB.prepare("SELECT * FROM doctors").all<DoctorRow>();
  return sortDoctors(results.map(toDoctor));
}

async function findDoctor(env: Env, id: number) {
  const row = await env.DB.prepare("SELECT * FROM doctors WHERE id = ?1").bind(id).first<DoctorRow>();
  if (!row) throw new Failure("not_found");
  return row;
}

/** The doctor online bookings go to. */
export async function mainDoctorId(env: Env) {
  const row = await env.DB.prepare("SELECT id FROM doctors WHERE main = 1").first<{ id: number }>();
  if (!row) throw new Error("no main doctor");
  return row.id;
}

/**
 * The doctor a staff booking or move asks for, as a database id. It must be
 * active, unless it is the doctor the appointment already has (`current`):
 * an appointment can stay with a doctor who has since been switched off.
 */
export async function bookableDoctor(env: Env, raw: unknown, current?: number) {
  if (typeof raw !== "string") throw new Failure("invalid");
  const row = await env.DB.prepare("SELECT * FROM doctors WHERE id = ?1").bind(doctorKey(raw)).first<DoctorRow>();
  if (!row || (row.active !== 1 && row.id !== current)) throw new Failure("invalid");
  return row;
}

export async function createDoctor(env: Env, body: unknown, actor: string) {
  const input = parseDoctorInput(body);
  if (!input) throw new Failure("invalid");
  const row = await env.DB.prepare("INSERT INTO doctors (name, active, main, color) VALUES (?1, ?2, 0, ?3) RETURNING *").bind(input.name, input.active ? 1 : 0, input.color).first<DoctorRow>();
  if (!row) throw new Error("doctor missing after insert");
  await auditStatement(env, actor, `Mjeku u shtua: ${input.name}`, `Doctor added: ${input.name}`).run();
  return toDoctor(row);
}

export async function updateDoctor(env: Env, id: string, body: unknown, actor: string) {
  const input = parseDoctorInput(body);
  if (!input) throw new Failure("invalid");
  const row = await findDoctor(env, doctorKey(id));
  // Online bookings always need someone to go to.
  if (row.main === 1 && !input.active) throw new Failure("invalid");
  await env.DB.batch([
    env.DB.prepare("UPDATE doctors SET name = ?2, active = ?3, color = ?4 WHERE id = ?1").bind(row.id, input.name, input.active ? 1 : 0, input.color),
    auditStatement(env, actor, `Mjeku u ndryshua: ${input.name}`, `Doctor updated: ${input.name}`),
  ]);
  return toDoctor(await findDoctor(env, row.id));
}

export async function setMainDoctor(env: Env, id: string, actor: string) {
  const row = await findDoctor(env, doctorKey(id));
  if (row.active !== 1) throw new Failure("invalid");
  if (row.main !== 1) {
    // One transaction, in this order: the unique index allows only one main doctor at any moment.
    await env.DB.batch([
      env.DB.prepare("UPDATE doctors SET main = 0 WHERE main = 1"),
      env.DB.prepare("UPDATE doctors SET main = 1 WHERE id = ?1").bind(row.id),
      auditStatement(env, actor, `Rezervimet online shkojnë te: ${row.name}`, `Online bookings now go to: ${row.name}`),
    ]);
  }
  return toDoctor(await findDoctor(env, row.id));
}
