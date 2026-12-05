import type { MetadataRoute } from "next";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://komputy.com";

import { updates } from "@/lib/content/updates";

const routes = [
  "",
  "/products/ecl",
  "/products/leases",
  "/products/credit-scoring",
  "/products/ifrs17",
  "/pricing",
  "/security",
  "/about",
  "/contact",
  "/updates",
  "/legal/terms",
  "/legal/privacy",
  "/legal/dpa",
  "/legal/cookies",
  ...updates.map((u) => `/updates/${u.slug}`),
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((r) => ({ url: `${SITE}${r}`, changeFrequency: r.startsWith("/legal") ? "yearly" : "monthly", priority: r === "" ? 1 : 0.7 }));
}
