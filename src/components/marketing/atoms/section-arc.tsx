import { cn } from "@/lib/utils";

/**
 * Wide, shallow convex hill marking the top of a section: highest in the middle, meeting the section edge at both
 * sides. `flip`: the concave version for a section's bottom edge (lowest in the middle, hangs below it). Filled with `currentColor` (set it to the section's background) and stretched to the full width.
 */
export function SectionArc({ className, flip }: { className?: string; flip?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 80"
      preserveAspectRatio="none"
      className={cn("pointer-events-none block w-full", className)}
    >
      <path d={flip ? "M0 0 C 320 76, 1120 76, 1440 0 Z" : "M0 80 C 320 4, 1120 4, 1440 80 Z"} fill="currentColor" />
    </svg>
  );
}
