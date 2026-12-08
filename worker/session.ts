import type { Env } from "./http";
import { SESSION_COOKIE, readCookie, sha256 } from "./security";

/** The signed-in member of staff for this request, or null. */
export async function currentStaff(request: Request, env: Env) {
  const token = readCookie(request, SESSION_COOKIE);
  if (!/^[0-9a-f]{64}$/.test(token)) return null;
  return env.DB.prepare("SELECT staff.id, staff.email FROM sessions JOIN staff ON staff.id = sessions.staff_id WHERE sessions.token_hash = ?1 AND sessions.expires_at > ?2")
    .bind(await sha256(token), Date.now())
    .first<{ id: number; email: string }>();
}
