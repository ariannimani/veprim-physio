import { Failure, type Env } from "./http";

const encoder = new TextEncoder();

const toBase64 = (bytes: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(bytes as ArrayBuffer)));
const fromBase64 = (text: string) => Uint8Array.from(atob(text), (ch) => ch.charCodeAt(0));

export async function sha256(text: string) {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** 256 bits from the system's secure random source, as hex. */
export function randomToken() {
  return [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/*
 * Passwords are stored as PBKDF2-SHA256 hashes computed by the runtime's
 * native Web Crypto, with a per-user salt. The iteration count is stored with
 * each hash so it can be raised later without locking anyone out.
 */
export const PASSWORD_ITERATIONS = 100_000;

export async function hashPassword(password: string, salt: Uint8Array, iterations: number) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256);
  return toBase64(bits);
}

export async function verifyPassword(password: string, stored: { password_hash: string; salt: string; iterations: number }) {
  const candidate = fromBase64(await hashPassword(password, fromBase64(stored.salt), stored.iterations));
  const expected = fromBase64(stored.password_hash);
  if (candidate.length !== expected.length) return false;
  // Compare without stopping at the first difference, so timing tells an attacker nothing.
  let difference = 0;
  for (let i = 0; i < expected.length; i++) difference |= candidate[i] ^ expected[i];
  return difference === 0;
}

export { toBase64 };

/**
 * A fixed-window limiter kept in D1: at most `limit` calls per `windowSeconds`
 * for one key. Used on sign-in and on booking creation, the two places an
 * outsider could otherwise hammer.
 */
export async function rateLimit(env: Env, key: string, limit: number, windowSeconds: number) {
  const bucket = Math.floor(Date.now() / 1000 / windowSeconds);
  const [row] = await env.DB.batch<{ count: number }>([
    env.DB.prepare(
      "INSERT INTO rate_limits (key, bucket, count) VALUES (?1, ?2, 1) ON CONFLICT (key, bucket) DO UPDATE SET count = count + 1 RETURNING count",
    ).bind(key, bucket),
    // Old windows are useless; clearing them here keeps the table tiny without a scheduled job.
    env.DB.prepare("DELETE FROM rate_limits WHERE key = ?1 AND bucket < ?2").bind(key, bucket),
  ]);
  if ((row.results[0]?.count ?? 0) > limit) throw new Failure("rate_limited");
}

export function clientIp(request: Request) {
  return request.headers.get("cf-connecting-ip") ?? "unknown";
}

export const SESSION_COOKIE = "vt_session";
export const SESSION_DAYS = 14;

export function readCookie(request: Request, name: string) {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return "";
}

/** HttpOnly keeps scripts away from the session; SameSite=Strict keeps other sites from using it. */
export function sessionCookie(value: string, maxAgeSeconds: number, secure: boolean) {
  return `${SESSION_COOKIE}=${value}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${maxAgeSeconds}${secure ? "; Secure" : ""}`;
}

/** A request that changes data must come from this site's own pages. */
export function assertSameOrigin(request: Request, url: URL) {
  if (request.method === "GET" || request.method === "HEAD") return;
  const origin = request.headers.get("origin");
  if (origin !== url.origin) throw new Failure("unauthorised");
}
