"use client";

import { Group } from "@visx/group";
import { Pie } from "@visx/shape";
import type { ReactNode } from "react";

export interface DonutDatum {
  label: string;
  value: number;
  /** Tailwind fill class, e.g. "fill-brand-500" */ fill: string;
}

/** Donut with a centre label. First series should use the brand fill. */
export function DonutChart({
  data,
  center,
  size = 160,
  title,
}: {
  data: DonutDatum[];
  center?: ReactNode;
  size?: number;
  title: string;
}) {
  const r = size / 2;
  const total = data.reduce((a, d) => a + d.value, 0) || 1;
  return (
    <figure
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        role="img"
        aria-label={`${title}: ${data.map((d) => `${d.label} ${((d.value / total) * 100).toFixed(1)} %`).join(", ")}`}
      >
        <Group top={r} left={r}>
          <Pie
            data={data}
            pieValue={(d) => d.value}
            outerRadius={r}
            innerRadius={r * 0.72}
            padAngle={0.02}
            cornerRadius={2}
            pieSortValues={() => 0}
          >
            {(pie) =>
              pie.arcs.map((a) => (
                <path
                  key={a.data.label}
                  d={pie.path(a) ?? ""}
                  className={a.data.fill}
                >
                  <title>{`${a.data.label} ${((a.data.value / total) * 100).toFixed(1)} %`}</title>
                </path>
              ))
            }
          </Pie>
        </Group>
      </svg>
      {center && (
        <figcaption className="absolute inset-0 flex flex-col items-center justify-center text-center">
          {center}
        </figcaption>
      )}
    </figure>
  );
}
