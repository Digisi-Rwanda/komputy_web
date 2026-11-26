export const dynamic = "force-dynamic";

/** Render health check: no auth, outside /api so it never hits the backend. */
export function GET() {
  return new Response("ok", { headers: { "content-type": "text/plain", "cache-control": "no-store" } });
}
