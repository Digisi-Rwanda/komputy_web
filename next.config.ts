import type { NextConfig } from "next";

if (process.env.NODE_ENV === "production" && !process.env.API_URL) throw new Error("API_URL is required for a production build (the /api rewrite is baked in at build time).");
const API_URL = (process.env.API_URL ? process.env.API_URL.replace(/^(?!https?:\/\/)/, "http://") : "http://localhost:4100"); // Render hostport has no scheme

// Fonts are self-hosted (geist, next/font); no analytics. 'unsafe-inline' scripts: Next inline bootstrap without nonces.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "production" ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' https://*.r2.cloudflarestorage.com",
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
  // the dev badge sat on the sidebar rail (account avatar); keep it out of the way
  devIndicators: { position: "bottom-right" },
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // Rewrites forward all request headers (Cookie, Origin) and pass Set-Cookie back. SSE has its own route handler.
  async redirects() {
    return [
      // the Render address serves the same site: send it to the real domain so search engines see one copy (health checks stay local)
      { source: "/:path((?!healthz|api/).*)", has: [{ type: "host", value: "komputy-frontend.onrender.com" }], destination: "https://komputy.com/:path", permanent: true },
      { source: "/customers", destination: "/#customers", permanent: true },
      { source: "/customers/:path*", destination: "/#customers", permanent: true },
      { source: "/services/:path*", destination: "/#products", permanent: true },
      { source: "/enterprise", destination: "/contact?topic=sales", permanent: true },
      { source: "/help", destination: "/contact?topic=support", permanent: true },
    ];
  },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_URL}/api/:path*` }];
  },
};
export default nextConfig;
