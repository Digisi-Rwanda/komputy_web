"use client";
import { useId, useState } from "react";
import { scaleBand, scaleLinear } from "d3-scale";
import { C, fmtCompact, fmtPct, fmtSigned, fmtNum } from "./theme";
import { useChart, pt, Tooltip, SrTable, Sq } from "./core";

const AxisLabel = ({ x, y, label, color = "fill-subtle" }: { x: number; y: number; label: string; color?: string }) => {
  const [a, b] = label.includes("-") ? [label.slice(0, label.indexOf("-") + 1), label.slice(label.indexOf("-") + 1)] : [label, ""];
  return (
    <text x={x} y={y} textAnchor="middle" className={`${color} font-mono text-[10px] uppercase`}>
      <tspan x={x}>{a}</tspan>
      {b && <tspan x={x} dy={12}>{b}</tspan>}
    </text>
  );
};

/* ---------- StackedBars ---------- */

export type StageBar = { label: string; period?: string; s1: number; s2: number; s3: number };
export type StackedBarsProps = { data: StageBar[]; selected?: number; height?: number; format?: (v: number) => string; title: string };

export function StackedBars({ data, selected, height = 220, format = (v) => fmtCompact(v), title }: StackedBarsProps) {
  const { ref, w } = useChart();
  const [hover, setHover] = useState<number | null>(null);
  const B = 34;
  const x = scaleBand<number>().domain(data.map((_, i) => i)).range([0, w]).paddingInner(0.35).paddingOuter(0.1);
  const bw = Math.max(24, Math.min(x.bandwidth(), 40));
  const y = scaleLinear().domain([0, Math.max(...data.map((d) => d.s1 + d.s2 + d.s3))]).range([height - B, 12]);
  const active = hover ?? selected;
  const a = active != null ? data[active] : null;
  return (
    <div ref={ref} data-chart className="relative" style={{ height }}>
      {w > 0 && (
        <svg width={w} height={height} className="block overflow-visible" role="group" aria-label={title}>
          {data.map((d, i) => {
            const cx = x(i)! + x.bandwidth() / 2;
            let base = height - B;
            const segs = ([["s1", C.s1], ["s2", C.s2], ["s3", C.s3]] as const).map(([k, c]) => {
              const h = y(0) - y(d[k]);
              const seg = { y: base - h, h, c };
              base -= h;
              return seg;
            });
            const sel = selected === i;
            return (
              <g key={i}>
                <g data-bar>{segs.map((s, k) => <rect key={k} x={cx - bw / 2} y={s.y} width={bw} height={Math.max(s.h, 0)} fill={s.c} stroke="white" strokeWidth={1} />)}</g>
                {sel && <rect x={cx - bw / 2 - 5} y={base - 6} width={bw + 10} height={height - base + 4} fill="none" stroke={C.blue} strokeDasharray="4 3" />}
                <AxisLabel x={cx} y={height - B + 14} label={d.label} color={sel ? "fill-blue" : "fill-subtle"} />
                <rect {...pt(i, setHover, `${d.label}: total ${format(d.s1 + d.s2 + d.s3)}`)} x={x(i)!} y={0} width={x.bandwidth()} height={height} fill="transparent" />
              </g>
            );
          })}
        </svg>
      )}
      {a && active != null && w > 0 && (
        <Tooltip x={x(active)! + x.bandwidth() / 2} y={y(a.s1 + a.s2 + a.s3) - 10} w={w}>
          <div className="font-medium">{a.label}{a.period && ` · ${a.period}`}</div>
          {([["Stage 1", a.s1, C.s1], ["Stage 2", a.s2, C.s2], ["Stage 3", a.s3, C.s3]] as const).map(([l, v, c]) => (
            <div key={l} className="flex items-center gap-2"><Sq color={c} /><span className="w-14 font-ui">{l}</span><span className="ml-auto">{format(v)}</span></div>
          ))}
          <div className="mt-0.5 flex gap-2 border-t border-line pt-0.5 font-medium"><span className="font-ui">Total</span><span className="ml-auto">{format(a.s1 + a.s2 + a.s3)}</span></div>
        </Tooltip>
      )}
      <SrTable caption={title} head={["Run", "Stage 1", "Stage 2", "Stage 3", "Total"]} rows={data.map((d) => [d.label, format(d.s1), format(d.s2), format(d.s3), format(d.s1 + d.s2 + d.s3)])} />
    </div>
  );
}

/* ---------- GhostBars ---------- */

export type GhostBar = { label: string; value: number };
export type GhostBarsProps = { data: GhostBar[]; highlight: number; height?: number; format?: (v: number) => string; tooltip?: (d: GhostBar, i: number) => React.ReactNode; title: string };

export function GhostBars({ data, highlight, height = 220, format = (v) => fmtCompact(v), tooltip, title }: GhostBarsProps) {
  const { ref, w } = useChart();
  const [hover, setHover] = useState<number | null>(null);
  const hatch = useId();
  const B = 22;
  const x = scaleBand<number>().domain(data.map((_, i) => i)).range([0, w]).paddingInner(0.3).paddingOuter(0.1);
  const bw = Math.max(24, Math.min(x.bandwidth(), 40));
  const y = scaleLinear().domain([0, Math.max(...data.map((d) => d.value))]).range([height - B, 64]);
  const active = hover ?? highlight;
  const a = data[active];
  const ax = x(active)! + x.bandwidth() / 2;
  return (
    <div ref={ref} data-chart className="relative" style={{ height }}>
      {w > 0 && (
        <svg width={w} height={height} className="block overflow-visible" role="group" aria-label={title}>
          <defs>
            <pattern id={hatch} width={5} height={5} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width={5} height={5} fill={C.blue} />
              <line x1={0} y1={0} x2={0} y2={5} stroke="white" strokeOpacity={0.35} strokeWidth={1.5} />
            </pattern>
          </defs>
          {data.map((d, i) => {
            const cx = x(i)! + x.bandwidth() / 2;
            const hl = i === highlight;
            return (
              <g key={i}>
                <rect data-bar x={cx - bw / 2} y={y(d.value)} width={bw} height={height - B - y(d.value)} fill={hl ? `url(#${hatch})` : C.ghost} stroke={hl ? C.blue : "none"} />
                <text x={cx} y={height - 6} textAnchor="middle" className="fill-subtle font-mono text-[10px] uppercase">{d.label}</text>
                <rect {...pt(i, setHover, `${d.label}: ${format(d.value)}`)} x={x(i)!} y={0} width={x.bandwidth()} height={height} fill="transparent" />
              </g>
            );
          })}
          <g pointerEvents="none">
            <line x1={ax} x2={ax} y1={50} y2={y(a.value)} stroke={C.muted} strokeDasharray="3 3" />
            <rect x={ax - 5} y={y(a.value) - 5} width={10} height={10} fill="white" stroke={C.blue} strokeWidth={2} />
          </g>
        </svg>
      )}
      {w > 0 && (
        <Tooltip x={ax} y={52} w={w}>
          {tooltip ? tooltip(a, active) : <div className="font-medium">{a.label} · {format(a.value)}</div>}
        </Tooltip>
      )}
      <SrTable caption={title} head={["Period", "Value"]} rows={data.map((d) => [d.label, format(d.value)])} />
    </div>
  );
}

/* ---------- Waterfall ---------- */

/** First and last steps with `total: true` are absolute; the rest are deltas. */
export type WaterfallStep = { label: string; value: number; total?: boolean };
export type WaterfallProps = { data: WaterfallStep[]; height?: number; format?: (v: number) => string; title: string };

export function Waterfall({ data, height = 240, format = (v) => fmtNum(v), title }: WaterfallProps) {
  const { ref, w } = useChart();
  const [hover, setHover] = useState<number | null>(null);
  const B = 34;
  const bars = data.reduce<(WaterfallStep & { from: number; to: number })[]>((acc, d) => {
    const run = acc.at(-1)?.to ?? 0;
    return [...acc, { ...d, from: d.total ? 0 : run, to: d.total ? d.value : run + d.value }];
  }, []);
  const x = scaleBand<number>().domain(data.map((_, i) => i)).range([0, w]).paddingInner(0.25).paddingOuter(0.05);
  const y = scaleLinear().domain([0, Math.max(...bars.map((b) => Math.max(b.from, b.to))) * 1.12]).range([height - B, 8]);
  const bw = Math.max(24, x.bandwidth());
  const a = hover != null ? bars[hover] : null;
  return (
    <div ref={ref} data-chart className="relative" style={{ height }}>
      {w > 0 && (
        <svg width={w} height={height} className="block overflow-visible" role="group" aria-label={title}>
          {bars.map((b, i) => {
            const bx = x(i)! + (x.bandwidth() - bw) / 2;
            const top = y(Math.max(b.from, b.to));
            const fill = b.total ? C.navy : b.value >= 0 ? C.s1 : C.s3;
            const next = bars[i + 1];
            return (
              <g key={i}>
                <rect data-bar x={bx} y={top} width={bw} height={Math.max(2, Math.abs(y(b.from) - y(b.to)))} fill={fill} />
                {next && <line x1={bx + bw} x2={x(i + 1)! + (x.bandwidth() - bw) / 2} y1={y(b.to)} y2={y(b.to)} stroke={C.muted} strokeDasharray="2 2" />}
                <text x={bx + bw / 2} y={top - 6} textAnchor="middle" className="fill-ink font-mono text-[10px] tabular-nums">{b.total ? format(b.value) : fmtSigned(b.value)}</text>
                <text x={bx + bw / 2} y={height - B + 14} textAnchor="middle" className="fill-ink-2 font-ui text-[10px]">
                  {b.label.split(" ").map((t, k) => <tspan key={k} x={bx + bw / 2} dy={k ? 11 : 0}>{t}</tspan>)}
                </text>
                <rect {...pt(i, setHover, `${b.label}: ${b.total ? format(b.value) : fmtSigned(b.value)}`)} x={x(i)!} y={0} width={x.bandwidth()} height={height} fill="transparent" />
              </g>
            );
          })}
        </svg>
      )}
      {a && hover != null && (
        <Tooltip x={x(hover)! + x.bandwidth() / 2} y={y(Math.max(a.from, a.to)) - 18} w={w}>
          <div className="font-medium">{a.label}</div>
          <div>{a.total ? format(a.value) : `${fmtSigned(a.value)} → ${format(a.to)}`}</div>
        </Tooltip>
      )}
      <SrTable caption={title} head={["Step", "Change", "Running total"]} rows={bars.map((b) => [b.label, b.total ? "-" : fmtSigned(b.value), format(b.to)])} />
    </div>
  );
}

/* ---------- HBar ---------- */

export type HBarDatum = { label: string; value: number };
export type HBarProps = { data: HBarDatum[]; format?: (v: number) => string; title: string };

export function HBar({ data, format = (v) => fmtNum(v, 0), title }: HBarProps) {
  const { ref } = useChart();
  const [hover, setHover] = useState<number | null>(null);
  const total = data.reduce((s, d) => s + d.value, 0);
  const max = Math.max(...data.map((d) => d.value));
  return (
    <div ref={ref} data-chart className="relative">
      {data.map((d, i) => (
        <div key={d.label} {...pt(i, setHover, `${d.label}: ${format(d.value)}, ${fmtPct(d.value / total)}`)} className={`grid grid-cols-[5.5rem_1fr_auto_3.5rem] items-center gap-3 border-b border-line py-3.5 outline-none last:border-0 ${hover === i ? "bg-wash" : ""}`}>
          <span className="font-ui text-[13px] text-ink">{d.label}</span>
          <span className="h-4 bg-off-wash">
            <span data-barx className="block h-full bg-blue" style={{ width: `${(d.value / max) * 78}%` }} />
          </span>
          <span className="font-mono text-[13px] text-ink tabular-nums">{format(d.value)}</span>
          <span className="text-right font-mono text-[11px] text-subtle tabular-nums">{fmtPct(d.value / total)}</span>
        </div>
      ))}
      <SrTable caption={title} head={["Segment", "Value", "Share"]} rows={data.map((d) => [d.label, format(d.value), fmtPct(d.value / total)])} />
    </div>
  );
}
