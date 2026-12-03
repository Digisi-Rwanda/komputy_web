"use client";

import { ParentSize } from "@visx/responsive";
import { scaleBand, scaleLinear } from "@visx/scale";
import { compact } from "@/lib/format";

export interface WaterfallStep {
  label: string;
  value: number;
  kind?: "total";
}

/** Movement waterfall. Totals brand; increases red when increaseIsBad (more provision), decreases green. */
export function Waterfall({
  steps,
  title,
  height = 240,
  increaseIsBad = true,
}: {
  steps: WaterfallStep[];
  title: string;
  height?: number;
  increaseIsBad?: boolean;
}) {
  const bars = steps.reduce<
    (WaterfallStep & { lo: number; hi: number; end: number })[]
  >((acc, s) => {
    const prev = acc.length ? acc[acc.length - 1].end : 0;
    const from = s.kind === "total" ? 0 : prev,
      to = s.kind === "total" ? s.value : prev + s.value;
    return [
      ...acc,
      { ...s, lo: Math.min(from, to), hi: Math.max(from, to), end: to },
    ];
  }, []);
  const hi = Math.max(...bars.map((b) => b.hi));
  const lo = Math.min(...bars.map((b) => (b.kind ? b.hi : b.lo)));
  const base = Math.max(0, lo - (hi - lo) * 0.6);
  const up = increaseIsBad ? "fill-content-error/60" : "fill-content-success",
    down = increaseIsBad ? "fill-content-success" : "fill-content-error/60";
  return (
    <figure style={{ height }}>
      <ParentSize>
        {({ width }) => {
          const top = 22,
            bottom = height - 28;
          const xs = scaleBand({
            domain: bars.map((b) => b.label),
            range: [0, width],
            padding: 0.3,
          });
          const ys = scaleLinear({ domain: [base, hi], range: [bottom, top] });
          return (
            <svg
              width={width}
              height={height}
              role="img"
              aria-label={`${title}: ${steps.map((s) => `${s.label} ${compact(s.value)}`).join(", ")}`}
            >
              {bars.map((b, i) => {
                const x = xs(b.label) ?? 0,
                  w = xs.bandwidth(),
                  yt = ys(b.hi),
                  yb = b.kind ? bottom : ys(b.lo);
                const next = bars[i + 1],
                  joinY = ys(b.end);
                return (
                  <g key={b.label}>
                    <rect
                      x={x}
                      y={yt}
                      width={w}
                      height={Math.max(2, yb - yt)}
                      rx={3}
                      className={
                        b.kind ? "fill-brand-500" : b.value >= 0 ? up : down
                      }
                    />
                    {next && (
                      <line
                        x1={x + w}
                        x2={xs(next.label) ?? 0}
                        y1={joinY}
                        y2={joinY}
                        className="stroke-border-default"
                        strokeDasharray="2 2"
                      />
                    )}
                    <text
                      x={x + w / 2}
                      y={yt - 6}
                      fontSize={10}
                      textAnchor="middle"
                      className="fill-content-default"
                    >
                      {b.kind
                        ? compact(b.value)
                        : `${b.value >= 0 ? "+" : ""}${compact(b.value)}`}
                    </text>
                    <text
                      x={x + w / 2}
                      y={height - 10}
                      fontSize={10}
                      textAnchor="middle"
                      className="fill-content-subtle"
                    >
                      {b.label}
                    </text>
                  </g>
                );
              })}
              <line
                x1={0}
                x2={width}
                y1={bottom}
                y2={bottom}
                className="stroke-border-subtle"
              />
            </svg>
          );
        }}
      </ParentSize>
    </figure>
  );
}
