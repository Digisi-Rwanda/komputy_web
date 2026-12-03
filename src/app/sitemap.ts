import type { MetadataRoute } from "next";
import { LEGAL } from "@/content/pages/legal";

const BASE = "https://komputy.com";

/** Public marketing pages only; the signed-in app and auth screens are kept out of search. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/pricing", "/security", "/about", "/contact", "/updates", ...LEGAL.map((d) => `/legal/${d.slug}`)];
  return pages.map((p) => ({ url: `${BASE}${p === "/" ? "" : p}`, changeFrequency: p === "/updates" ? "weekly" : "monthly", priority: p === "/" ? 1 : 0.7 }));
}
