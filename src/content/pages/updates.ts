export { UPDATES, type Update } from "@/data/updates";

export const updatesCopy = {
  title: "Changelog",
  description: "All the latest updates, improvements and fixes to Komputy.",
  rss: { label: "Subscribe via RSS", href: "/updates/rss.xml" },
  groups: { new: "New", improved: "Improved", fixed: "Fixed" } as const,
};
