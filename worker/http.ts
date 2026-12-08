import type { ApiErrorCode } from "../lib/api/types";

export type Env = {
  DB: D1Database;
  ASSETS: Fetcher;
  /** R2 bucket for photos uploaded in the dashboard. */
  PHOTOS: R2Bucket;
  PAYMENT_PROVIDER: string;
  /** "none", "log" or "resend" (see email/provider.ts). */
  EMAIL_PROVIDER?: string;
  EMAIL_FROM?: string;
  /** A secret: set with `wrangler secret put`, never in wrangler.jsonc. */
  RESEND_API_KEY?: string;
};

export type Staff = { id: number; email: string };

export type Context = {
  request: Request;
  env: Env;
  url: URL;
  params: Record<string, string>;
  /** Set by `staffOnly` routes. */
  staff: Staff | null;
  /** The parsed JSON body, or an empty object. Routes added with `rawBody` read `request` themselves. */
  body: Record<string, unknown>;
  /** Keeps the Worker alive for work that finishes after the answer is sent. */
  waitUntil: (work: Promise<unknown>) => void;
};

const statusOf: Record<ApiErrorCode, number> = {
  invalid: 400,
  unauthorised: 401,
  not_found: 404,
  slot_taken: 409,
  closed: 409,
  expired: 410,
  payment_declined: 402,
  rate_limited: 429,
  network: 500,
};

/** Thrown anywhere in a handler to answer with an error code the site understands. */
export class Failure extends Error {
  constructor(public code: ApiErrorCode) {
    super(code);
  }
}

// API answers hold personal data or live availability: never cache them.
const headers = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };

export function json(data: unknown, init: { status?: number; headers?: Record<string, string> } = {}) {
  return new Response(JSON.stringify(data ?? null), { status: init.status ?? 200, headers: { ...headers, ...init.headers } });
}

export function failure(code: ApiErrorCode) {
  return json({ error: code }, { status: statusOf[code] });
}

type Handler = (c: Context) => Promise<Response | unknown>;
type Route = { method: string; parts: string[]; handler: Handler; staffOnly: boolean; rawBody: boolean };

/** A small router: exact path segments and `:name` parameters. */
export class Router {
  private routes: Route[] = [];

  add(method: string, path: string, handler: Handler, options: { staffOnly?: boolean; rawBody?: boolean } = {}) {
    this.routes.push({ method, parts: path.split("/").filter(Boolean), handler, staffOnly: options.staffOnly ?? false, rawBody: options.rawBody ?? false });
  }

  match(method: string, pathname: string) {
    const parts = pathname.split("/").filter(Boolean);
    let pathExists = false;
    for (const route of this.routes) {
      if (route.parts.length !== parts.length) continue;
      const params: Record<string, string> = {};
      const ok = route.parts.every((part, i) => {
        if (part.startsWith(":")) {
          params[part.slice(1)] = decodeURIComponent(parts[i]);
          return true;
        }
        return part === parts[i];
      });
      if (!ok) continue;
      pathExists = true;
      if (route.method === method) return { route, params };
    }
    return pathExists ? "method_not_allowed" : null;
  }
}

/** Reads a JSON object body of at most 8 KB. Anything else is `invalid`. */
export async function readBody(request: Request): Promise<Record<string, unknown>> {
  if (request.method === "GET" || request.method === "HEAD") return {};
  const text = await request.text();
  if (text === "") return {};
  if (text.length > 8192 || !(request.headers.get("content-type") ?? "").includes("application/json")) throw new Failure("invalid");
  try {
    const value: unknown = JSON.parse(text);
    if (typeof value !== "object" || value === null || Array.isArray(value)) throw new Failure("invalid");
    return value as Record<string, unknown>;
  } catch {
    throw new Failure("invalid");
  }
}

export const str = (value: unknown, max = 200) => (typeof value === "string" && value.length <= max ? value : "");
