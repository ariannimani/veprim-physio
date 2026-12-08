import { Failure, Router, failure, json, readBody, type Context, type Env } from "./http";
import { publicRoutes } from "./routes/public";
import { sessionRoutes } from "./routes/session";
import { staffRoutes } from "./routes/staff";
import { assertSameOrigin } from "./security";
import { currentStaff } from "./session";

/*
 * The booking API. It answers only /api/*; every page of the site is a
 * static file served without running this code.
 */
const router = new Router();
publicRoutes(router);
sessionRoutes(router);
staffRoutes(router);

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    // Only /api/* is routed here (see wrangler.jsonc). Anything else is a static file.
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);

    try {
      const found = router.match(request.method, url.pathname);
      if (found === null) return failure("not_found");
      if (found === "method_not_allowed") return json({ error: "invalid" }, { status: 405 });

      assertSameOrigin(request, url);
      const staff = found.route.staffOnly ? await currentStaff(request, env) : null;
      if (found.route.staffOnly && !staff) return failure("unauthorised");

      const context: Context = { request, env, url, params: found.params, staff, body: found.route.rawBody ? {} : await readBody(request), waitUntil: (work) => ctx.waitUntil(work) };
      const result = await found.route.handler(context);
      return result instanceof Response ? result : json(result);
    } catch (error) {
      if (error instanceof Failure) return failure(error.code);
      // The details go to the Worker's logs, never to the visitor.
      console.error("api error", url.pathname, error);
      return failure("network");
    }
  },
} satisfies ExportedHandler<Env>;
