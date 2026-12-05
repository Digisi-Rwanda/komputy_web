import type { MetadataRoute } from "next";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://komputy.com";
const AUTH = ["/sign-in", "/sign-up", "/verify-email", "/verify-email-pending", "/forgot-password", "/reset-password", "/invite/", "/select-workspace", "/new-workspace", "/auth/", "/hub", "/home", "/ecl", "/notifications", "/activity", "/leases", "/admin", "/account", "/locked", "/app-kit"];

export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/", disallow: AUTH }], sitemap: `${SITE}/sitemap.xml` };
}
