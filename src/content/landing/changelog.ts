import { UPDATES } from "@/data/updates";

export type ChangelogEntry = { title: string; href: string; date: string; dateLabel: string };

export const changelogContent = {
  title: "We ship fast",
  description: "Always improving the engine, the checks and the close.",
  cta: { label: "All updates", href: "/updates" },
  entries: UPDATES.slice(0, 4).map((u) => ({
    title: `${u.version} · ${u.title}`,
    href: `/updates#${u.id}`,
    date: u.date,
    dateLabel: new Date(`${u.date}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }),
  })) satisfies ChangelogEntry[],
};
