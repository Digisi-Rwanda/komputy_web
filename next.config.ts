import type { NextConfig } from "next";

if (process.env.NODE_ENV === "production" && process.env.CI !== "true" && !process.env.API_URL) throw new Error("API_URL is required for a production build (the /api rewrite is baked in at build time).");
const API_URL = process.env.API_URL ? process.env.API_URL.replace(/^(?!https?:\/\/)/, "http://") : "http://localhost:4100"; // Render passes a bare hostport
const dev = process.env.NODE_ENV !== "production";

// Fonts are self-hosted; no analytics. 'unsafe-inline' scripts: Next's inline bootstrap without nonces.
// Uploads PUT straight to object storage: R2 in production, MinIO (:9050) locally.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src 'self' https://*.r2.cloudflarestorage.com${dev ? " http://localhost:9050 ws:" : ""}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: csp },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  experimental: { agentFeedback: true },
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  turbopack: { rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } } },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return [
      // The Render address serves the same site: send it to the real domain (health checks and the API stay local).
      { source: "/:path((?!healthz|api/).*)", has: [{ type: "host", value: "komputy-frontend.onrender.com" }], destination: "https://komputy.com/:path", permanent: true },
      // Old site URLs.
      { source: "/customers/:path*", destination: "/#customers", permanent: true },
      { source: "/services/:path*", destination: "/#products", permanent: true },
      { source: "/enterprise", destination: "/contact?topic=sales", permanent: true },
      { source: "/help", destination: "/contact?topic=support", permanent: true },
      { source: "/dashboard", destination: "/hub", permanent: false },
      // Lease screens merged into fewer tabs (Dec 2026): query strings (view, batch) pass through.
      { source: "/leases/register", destination: "/leases", permanent: false },
      { source: "/leases/inbox", destination: "/leases", permanent: false },
      { source: "/leases/intake/:path*", destination: "/leases/add", permanent: false },
      { source: "/leases/imports/:path*", destination: "/leases/add", permanent: false },
      { source: "/leases/journals", destination: "/leases/close", permanent: false },
      { source: "/leases/new", has: [{ type: "query", key: "mode", value: "import" }], destination: "/leases/add", permanent: false },
    ];
  },
  // Rewrites forward every request header (Cookie, Origin) and pass Set-Cookie back; SSE has its own route handler.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_URL}/api/:path*` }];
  },
};

export default nextConfig;
