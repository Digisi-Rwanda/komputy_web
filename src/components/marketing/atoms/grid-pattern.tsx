"use client";

import { cn } from "@/lib/utils";
import { useId } from "react";

/** SVG square-grid background. `patternOffset` shifts the lines (the site subtracts 1px). */
export function GridPattern({
  cellSize = 12,
  strokeWidth = 1,
  patternOffset = [0, 0],
  className,
}: {
  cellSize?: number;
  strokeWidth?: number;
  patternOffset?: [number, number];
  className?: string;
}) {
  const id = `grid-${useId()}`;
  return (
    <svg className={cn("pointer-events-none absolute inset-0 text-black/10", className)} width="100%" height="100%">
      <defs>
        <pattern
          id={id}
          x={patternOffset[0] - 1}
          y={patternOffset[1] - 1}
          width={cellSize}
          height={cellSize}
          patternUnits="userSpaceOnUse"
        >
          <path d={`M ${cellSize} 0 L 0 0 0 ${cellSize}`} fill="transparent" stroke="currentColor" strokeWidth={strokeWidth} />
        </pattern>
      </defs>
      <rect fill={`url(#${id})`} width="100%" height="100%" />
    </svg>
  );
}
