import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

/** Small teal label above a heading: a short rule plus uppercase text. Same on every section. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-brand-700", className)}>
      <span aria-hidden className="h-px w-6 bg-brand-500" />
      {children}
    </span>
  );
}
