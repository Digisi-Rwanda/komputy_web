import type { MetadataRoute } from "next";

// Signed-in app, auth flows and the API: nothing for search engines there.
const PRIVATE = ["/api/", "/hub", "/home", "/ecl", "/leases", "/admin", "/account", "/notifications", "/activity", "/locked", "/platform", "/onboarding", "/select-workspace", "/new-workspace", "/sign-in", "/sign-up", "/forgot-password", "/reset-password", "/verify-email", "/verify-email-pending", "/invite", "/auth"];

export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/", disallow: PRIVATE }], sitemap: "https://komputy.com/sitemap.xml", host: "https://komputy.com" };
}
