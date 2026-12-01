/**
 * Worker entry for buildtechsandiego.
 *
 * wrangler.jsonc sets `assets.run_worker_first: ["/api/*"]`, so this script only runs for
 * /api/* requests. Everything else (the SPA, images, videos) is served directly from
 * static assets without invoking the Worker.
 */
import { handleSubmit, methodNotAllowed, type Env as SubmitEnv } from "./submit";

interface Env extends SubmitEnv {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);

    if (pathname === "/api/submit") {
      return request.method === "POST" ? handleSubmit(request, env) : methodNotAllowed();
    }

    if (pathname.startsWith("/api/")) {
      return new Response(JSON.stringify({ ok: false, error: "Not found." }), {
        status: 404,
        headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
      });
    }

    // Not reached with the current run_worker_first config; kept so widening it stays safe.
    return env.ASSETS.fetch(request);
  },
};
