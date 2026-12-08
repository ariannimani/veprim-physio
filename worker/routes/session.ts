import { isEmail, isPassword } from "../../lib/validation";
import { Failure, json, str, type Router } from "../http";
import { SESSION_COOKIE, SESSION_DAYS, clientIp, randomToken, rateLimit, readCookie, sessionCookie, sha256, verifyPassword } from "../security";
import { currentStaff } from "../session";
import * as store from "../store";

/** Staff sign-in, sign-out and the session check. */
export function sessionRoutes(router: Router) {
  router.add("POST", "/api/admin/sign-in", async (c) => {
    await rateLimit(c.env, `signin:${clientIp(c.request)}`, 5, 600);
    const email = str(c.body.email).trim().toLowerCase();
    const password = str(c.body.password, 200);
    if (!isEmail(email) || !isPassword(password)) throw new Failure("unauthorised");
    const staff = await c.env.DB.prepare("SELECT id, email, password_hash, salt, iterations FROM staff WHERE email = ?1").bind(email).first<{ id: number; email: string; password_hash: string; salt: string; iterations: number }>();
    if (!staff || !(await verifyPassword(password, staff))) {
      await store.audit(c.env, "system", `Hyrje e dështuar: ${email}`, `Failed sign-in: ${email}`);
      throw new Failure("unauthorised");
    }
    const token = randomToken();
    const now = Date.now();
    await c.env.DB.batch([
      c.env.DB.prepare("DELETE FROM sessions WHERE expires_at <= ?1").bind(now),
      c.env.DB.prepare("INSERT INTO sessions (token_hash, staff_id, expires_at) VALUES (?1, ?2, ?3)").bind(await sha256(token), staff.id, now + SESSION_DAYS * 86_400_000),
      c.env.DB.prepare("INSERT INTO audit_log (at, actor, text_sq, text_en) VALUES (?1, ?2, 'Hyrje në panel', 'Signed in to the dashboard')").bind(now, staff.email),
    ]);
    return json(null, { headers: { "set-cookie": sessionCookie(token, SESSION_DAYS * 86_400, c.url.protocol === "https:") } });
  });

  router.add("POST", "/api/admin/sign-out", async (c) => {
    const token = readCookie(c.request, SESSION_COOKIE);
    if (token) await c.env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?1").bind(await sha256(token)).run();
    return json(null, { headers: { "set-cookie": sessionCookie("", 0, c.url.protocol === "https:") } });
  });

  router.add("GET", "/api/admin/session", async (c) => ({ signedIn: (await currentStaff(c.request, c.env)) !== null }));
}
