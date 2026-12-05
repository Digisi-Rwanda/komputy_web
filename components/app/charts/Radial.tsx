"use client";
import { useState } from "react";
import { scaleLinear } from "d3-scale";
import { arc, pie } from "d3-shape";
import { C, fmtPct } from "./theme";
import { useChart, pt, Tooltip, SrTable, Sq } from "./core";

/* ---------- Gauge ---------- */

export type GaugeProps = { value: number; label: string; blocks?: number; display?: string; title: string };

/** Half circle of sharp blocks; filled blocks fade blue → pale, the rest are faint. value is 0..1. */
export function Gauge({ value, label, blocks = 18, display, title }: GaugeProps) {
  const { ref, w } = useChart();
  const size = Math.min(w, 300);
  const r = size / 2 - 4;
  const len = r * 0.2;
  const filled = Math.round(value * blocks);
  const fade = scaleLinear<string>().domain([0, Math.max(filled - 1, 1)]).range([C.blue, C.blueSoft]);
  const bw = ((Math.PI * r) / blocks) * 0.62;
  return (
    <div ref={ref} className="relative" role="img" aria-label={`${title}: ${display ?? fmtPct(value)} ${label}`}>
      {w > 0 && (
        <svg width={w} height={r + 8} className="block" aria-hidden>
          <g transform={`translate(${w / 2},${r + 4})`}>
            {Array.from({ length: blocks }, (_, i) => {
              const deg = 180 - (i + 0.5) * (180 / blocks);
              return (
                <rect key={i} data-fade transform={`rotate(${-deg})`} x={r - len} y={-bw / 2} width={len} height={bw} fill={i < filled ? fade(i) : C.bluePale} fillOpacity={i < filled ? 1 : 0.7} />
              );
            })}
          </g>
        </svg>
      )}
      <div className="absolute inset-x-0 bottom-0 text-center">
        <div className="font-ui text-[40px] leading-none font-light tracking-tight text-ink tabular-nums">{display ?? fmtPct(value)}</div>
        <div className="mt-2 font-mono text-[12px] tracking-wide text-ink uppercase">{label}</div>
      </div>
    </div>
  );
}

/* ---------- Donut ---------- */

export type DonutSlice = { label: string; value: number; color: string };
export type DonutProps = {
  data: DonutSlice[];
  centerValue: string;
  centerLabel?: string;
  centerEyebrow?: string;
  format?: (v: number) => string;
  /** Optional legend table to the right: one row per slice (first column gets the slice's colour square). */
  legend?: { head: string[]; rows: string[][] };
  size?: number;
  title: string;
};

export function Donut({ data, centerValue, centerLabel, centerEyebrow, format = (v) => fmtPct(v), legend, size = 136, title }: DonutProps) {
  const [hover, setHover] = useState<number | null>(null);
  const total = data.reduce((s, d) => s + d.value, 0);
  const arcs = pie<DonutSlice>().value((d) => d.value).sort(null).startAngle(-Math.PI / 2).endAngle((3 * Math.PI) / 2)(data);
  const r = size / 2;
  const g = arc<(typeof arcs)[number]>().innerRadius(r - 16).outerRadius(r);
  const { ref } = useChart();
  const a = hover != null ? arcs[hover] : null;
  return (
    <div ref={ref} data-chart className="flex items-center gap-4">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="block overflow-visible" role="group" aria-label={title}>
          <g transform={`translate(${r},${r})`}>
            {arcs.map((s, i) => (
              <path key={i} data-fade {...pt(i, setHover, `${s.data.label}: ${format(s.data.value / total)}`)} d={g(s) ?? ""} fill={s.data.color} stroke="white" strokeWidth={hover === i ? 0 : 1} />
            ))}
          </g>
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          {centerEyebrow && <span className="font-mono text-[9px] text-ink uppercase">{centerEyebrow}</span>}
          <span className="font-ui text-[22px] leading-tight font-light text-ink tabular-nums">{centerValue}</span>
          {centerLabel && <span className="font-mono text-[9px] text-ink uppercase">{centerLabel}</span>}
        </div>
        {a && <Tooltip x={r + g.centroid(a)[0]} y={r + g.centroid(a)[1] - 4}><span className="font-medium">{a.data.label}</span> · {format(a.data.value / total)}</Tooltip>}
      </div>
      {legend && (
        <table className="min-w-0 flex-1 border border-line text-[11px] tabular-nums">
          <thead>
            <tr className="border-b border-line">{legend.head.map((h) => <th key={h} scope="col" className="border-l border-line px-2 py-2 text-right font-mono text-[9px] font-medium text-ink uppercase first:border-l-0 first:text-left">{h}</th>)}</tr>
          </thead>
          <tbody>
            {legend.rows.map((row, i) => (
              <tr key={i} className={`border-b border-line last:border-0 ${hover === i ? "bg-wash" : ""}`}>
                {row.map((c, j) => j ? <td key={j} className="border-l border-line px-2 py-3 text-right font-mono text-ink">{c}</td> : (
                  <th key={j} scope="row" className="px-2 py-3 text-left font-ui font-normal text-ink-2"><span className="inline-flex items-center gap-1.5"><Sq color={data[i]?.color ?? C.muted} />{c}</span></th>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {!legend && <SrTable caption={title} head={["Slice", "Value", "Share"]} rows={data.map((d) => [d.label, d.value, format(d.value / total)])} />}
    </div>
  );
}
