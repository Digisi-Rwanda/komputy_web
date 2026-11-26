import { cn } from "@/lib/utils";
import { useId } from "react";

/** Dotted background (2px dots on a 12px grid) used behind manifesto and testimonials. */
export function DotsPattern({ className }: { className?: string }) {
  const id = `dots-${useId()}`;
  return (
    <svg className={cn("pointer-events-none absolute inset-0", className)} width="100%" height="100%">
      <defs>
        <pattern id={id} x={-1} y={-1} width={12} height={12} patternUnits="userSpaceOnUse">
          <rect x={1} y={1} width={2} height={2} fill="currentColor" />
        </pattern>
      </defs>
      <rect fill={`url(#${id})`} width="100%" height="100%" />
    </svg>
  );
}
