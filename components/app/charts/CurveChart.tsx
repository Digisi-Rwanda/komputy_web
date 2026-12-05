"use client";
import { useState } from "react";
import { scaleLinear } from "d3-scale";
import { line, curveMonotoneX } from "d3-shape";
import { C, fmtPct } from "./theme";
import { useChart, pt, Tooltip, SrTable, Sq } from "./core";

/** values[0] is month 1. Values are fractions 0..1. */
export type Curve = { label: string; color: string; values: number[] };
export type CurveChartProps = {
  curves: Curve[];
  /** Shaded window from month 1 to this month. 0 hides it. */
  window?: number;
  windowLabel?: string;
  /** Month shown with a tooltip when nothing is hovered. */
  initial?: number;
  height?: number;
  title: string;
};

const M = { t: 18, r: 64, b: 22, l: 34 };

export function CurveChart({ curves, window = 12, windowLabel = "12-MONTH WINDOW · STAGE 1 ECL", initial, height = 220, title }: CurveChartProps) {
  const { ref, w } = useChart();
  const [hover, setHover] = useState<number | null>(null);
  const n = Math.max(...curves.map((c) => c.values.length));
  const x = scaleLinear().domain([1, n]).range([M.l, w - M.r]);
  const y = scaleLinear().domain([0, 1]).range([height - M.b, M.t]);
  const ln = line<number>().x((_, i) => x(i + 1)).y((v) => y(v)).curve(curveMonotoneX);
  const active = hover ?? (initial != null ? initial - 1 : null);
  const step = (x(n) - x(1)) / Math.max(n - 1, 1);
  const xt = [1, 12, 24, 36, 48, 60].filter((m) => m <= n);
  // endpoint labels: keep at least 26px apart
  const ends = curves.map((c, i) => ({ i, y: y(c.values.at(-1) ?? 0) })).sort((a, b) => a.y - b.y);
  ends.forEach((e, k) => { if (k && e.y - ends[k - 1].y < 26) e.y = ends[k - 1].y + 26; });

  return (
    <div ref={ref} data-chart className="relative" style={{ height }}>
      {w > 0 && (
        <svg width={w} height={height} className="block overflow-visible" role="group" aria-label={title}>
          {window > 0 && (
            <g data-fade>
              <rect x={x(1)} y={M.t} width={x(window) - x(1)} height={height - M.t - M.b} fill={C.wash} />
              <text x={x(1) + 4} y={M.t - 6} className="fill-blue font-mono text-[9px] uppercase">{windowLabel}</text>
            </g>
          )}
          {[0, 0.5, 1].map((t) => (
            <g key={t}>
              <line x1={M.l} x2={w - M.r} y1={y(t)} y2={y(t)} stroke={C.line} />
              <text x={0} y={y(t) + 3} className="fill-subtle font-mono text-[10px] tabular-nums">{fmtPct(t, 0)}</text>
            </g>
          ))}
          {xt.map((m) => <text key={m} x={x(m)} y={height - 6} textAnchor="middle" className="fill-subtle font-mono text-[10px]">{m}</text>)}
          {curves.map((c) => <path key={c.label} data-line d={ln(c.values) ?? ""} fill="none" stroke={c.color} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />)}
          {ends.map((e) => {
            const c = curves[e.i];
            return (
              <g key={c.label} data-fade>
                <rect x={w - M.r + 10} y={e.y - 9} width={7} height={7} fill={c.color} />
                <text x={w - M.r + 21} y={e.y - 2} className="fill-ink-2 font-ui text-[10px]">{c.label}</text>
                <text x={w - M.r + 21} y={e.y + 11} className="fill-ink font-mono text-[10px] font-medium tabular-nums">{fmtPct(c.values.at(-1) ?? 0, 0)}</text>
              </g>
            );
          })}
          {Array.from({ length: n }, (_, i) => (
            <rect key={i} {...pt(i, setHover, `Month ${i + 1}: ${curves.map((c) => `${c.label} ${fmtPct(c.values[i] ?? 0)}`).join(", ")}`)} x={x(i + 1) - step / 2} y={M.t} width={step} height={height - M.t - M.b} fill="transparent" />
          ))}
          {active != null && (
            <g pointerEvents="none">
              <line x1={x(active + 1)} x2={x(active + 1)} y1={M.t} y2={height - M.b} stroke={C.muted} strokeDasharray="3 3" />
              {curves.map((c) => <rect key={c.label} x={x(active + 1) - 4} y={y(c.values[active] ?? 0) - 4} width={8} height={8} fill="white" stroke={c.color} strokeWidth={1.75} />)}
            </g>
          )}
        </svg>
      )}
      {active != null && w > 0 && (
        <Tooltip x={x(active + 1) + 56} y={M.t + 4} w={w} below>
          <div className="font-medium uppercase">Month {active + 1}</div>
          {curves.map((c) => (
            <div key={c.label} className="flex items-center gap-2"><Sq color={c.color} /><span className="w-14 font-ui">{c.label}</span><span className="ml-auto">{fmtPct(c.values[active] ?? 0)}</span></div>
          ))}
        </Tooltip>
      )}
      <SrTable caption={title} head={["Month", ...curves.map((c) => c.label)]} rows={Array.from({ length: n }, (_, i) => [i + 1, ...curves.map((c) => fmtPct(c.values[i] ?? 0))])} />
    </div>
  );
}
