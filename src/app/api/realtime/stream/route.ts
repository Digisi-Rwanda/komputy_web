// Dedicated SSE proxy: filesystem routes win over the /api rewrite, and this one never buffers or compresses.
export const dynamic = "force-dynamic";

const API_URL = (process.env.API_URL ? process.env.API_URL.replace(/^(?!https?:\/\/)/, "http://") : "http://localhost:4100"); // Render hostport has no scheme
const FORWARD = ["cookie", "last-event-id", "origin", "user-agent", "x-forwarded-for"];

export async function GET(req: Request) {
  const headers = new Headers({ accept: "text/event-stream" });
  for (const h of FORWARD) { const v = req.headers.get(h); if (v) headers.set(h, v); }
  const upstream = await fetch(`${API_URL}/api/realtime/stream${new URL(req.url).search}`, { headers, signal: req.signal, cache: "no-store" });
  if (!upstream.ok || !upstream.body) return new Response(upstream.body, { status: upstream.status, headers: { "content-type": upstream.headers.get("content-type") ?? "text/plain" } });
  return new Response(upstream.body, {
    headers: { "content-type": "text/event-stream", "cache-control": "no-cache, no-transform", connection: "keep-alive", "x-accel-buffering": "no" },
  });
}
