"use client";

import { ParentSize } from "@visx/responsive";
import { scaleBand, scaleLinear } from "@visx/scale";
import { useState } from "react";
import { cn } from "@/lib/utils";

export interface BarSeries<T> {
  key: string;
  label: string;
  value: (d: T) => number;
  /** Tailwind fill + bg class pair, series 1 brand. */ fill: string;
  dot: string;
}

/** Vertical stacked bars with hover tooltip and legend. One series = plain bar chart. */
export function StackedBars<T>({
  data,
  x,
  series,
  format = String,
  height = 220,
  title,
}: {
  data: T[];
  x: (d: T) => string;
  series: BarSeries<T>[];
  format?: (v: number) => string;
  height?: number;
  title: string;
}) {
  const [hover, setHover] = useState<number>();
  const totals = data.map((d) => series.reduce((a, s) => a + s.value(d), 0));
  return (
    <figure className="flex flex-col gap-3">
      {series.length > 1 && (
        <figcaption className="flex flex-wrap gap-3 text-xs text-content-subtle">
          {series.map((s) => (
            <span key={s.key} className="flex items-center gap-1.5">
              <span aria-hidden className={cn("size-2 rounded-sm", s.dot)} />
              {s.label}
            </span>
          ))}
        </figcaption>
      )}
      <div className="relative" style={{ height }}>
        <ParentSize>
          {({ width }) => {
            const L = 52,
              B = 22,
              T = 8;
            const xs = scaleBand({
              domain: data.map(x),
              range: [L, Math.max(L, width)],
              padding: 0.4,
            });
            const ys = scaleLinear({
              domain: [0, Math.max(...totals, 1) * 1.05],
              range: [height - B, T],
              nice: true,
            });
            return (
              <svg
                width={width}
                height={height}
                role="img"
                aria-label={title}
                onMouseLeave={() => setHover(undefined)}
              >
                {ys.ticks(4).map((t) => (
                  <g key={t}>
                    <line
                      x1={L}
                      x2={width}
                      y1={ys(t)}
                      y2={ys(t)}
                      className="stroke-border-subtle"
                    />
                    <text
                      x={L - 8}
                      y={ys(t) + 3}
                      fontSize={10}
                      textAnchor="end"
                      className="fill-content-subtle"
                    >
                      {format(t)}
                    </text>
                  </g>
                ))}
                {data.map((d, i) => {
                  let acc = 0;
                  const x0 = xs(x(d)) ?? 0;
                  return (
                    <g
                      key={x(d)}
                      onMouseEnter={() => setHover(i)}
                      opacity={hover == null || hover === i ? 1 : 0.5}
                    >
                      <rect
                        x={x0 - xs.bandwidth() * 0.3}
                        y={T}
                        width={xs.bandwidth() * 1.6}
                        height={height - B - T}
                        fill="transparent"
                      />
                      {series.map((s) => {
                        const y0 = ys(acc),
                          y1 = ys((acc += s.value(d)));
                        return (
                          <rect
                            key={s.key}
                            x={x0}
                            y={y1}
                            width={xs.bandwidth()}
                            height={Math.max(0, y0 - y1)}
                            rx={2}
                            className={s.fill}
                          />
                        );
                      })}
                      <text
                        x={x0 + xs.bandwidth() / 2}
                        y={height - 6}
                        fontSize={10}
                        textAnchor="middle"
                        className="fill-content-subtle"
                      >
                        {x(d)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            );
          }}
        </ParentSize>
        {hover != null && (
          <div className="pointer-events-none absolute right-2 top-0 z-10 min-w-40 rounded-lg border border-border-subtle bg-bg-default px-3 py-2 text-xs shadow-sm">
            <p className="mb-1 font-medium text-content-emphasis">
              {x(data[hover])}
            </p>
            {series.map((s) => (
              <p
                key={s.key}
                className="flex items-center gap-2 text-content-subtle"
              >
                <span
                  aria-hidden
                  className={cn("size-1.5 rounded-full", s.dot)}
                />
                {s.label}
                <span className="ml-auto pl-3 tabular-nums text-content-emphasis">
                  {format(s.value(data[hover]))}
                </span>
              </p>
            ))}
            {series.length > 1 && (
              <p className="mt-1 flex border-t border-border-subtle pt-1 text-content-subtle">
                Total
                <span className="ml-auto tabular-nums text-content-emphasis">
                  {format(totals[hover])}
                </span>
              </p>
            )}
          </div>
        )}
      </div>
    </figure>
  );
}
