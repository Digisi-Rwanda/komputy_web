import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

/** Solid section backgrounds. Pages alternate them so neighbours never match (see SITE_COLOR_NAV_HERO_PLAN.md). */
export const sectionTone = {
  white: "bg-pure-white",
  ice: "bg-white",
  mint: "bg-mint-50",
  navy: "bg-navy-900 text-pure-white",
} as const;
export type SectionTone = keyof typeof sectionTone;

/** Full-bleed marketing band with a solid `tone`. Sections are separated by colour and spacing, not borders. */
export function GridSection({ className, tone = "white", ...props }: HTMLAttributes<HTMLDivElement> & { tone?: SectionTone }) {
  return <div className={cn("relative overflow-clip px-4", sectionTone[tone], className)} {...props} />;
}

/** The 1080px content column inside a GridSection. */
export function GridColumn({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("max-w-grid-width relative z-0 mx-auto", className)} {...props} />;
}
