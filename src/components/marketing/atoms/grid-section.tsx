import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

/**
 * Full-bleed band of the marketing grid. Consecutive sections share one border
 * (`[.grid-section_~_&]:border-t-0`), so stacking them draws a continuous grid.
 */
export function GridSection({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "grid-section border-grid-border relative overflow-clip px-4 [.grid-section_~_&]:border-t-0",
        className,
      )}
      {...props}
    />
  );
}

/** The 1080px column inside a GridSection, with the vertical grid lines. */
export function GridColumn({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("max-w-grid-width border-grid-border relative z-0 mx-auto", className)}
      {...props}
    />
  );
}
