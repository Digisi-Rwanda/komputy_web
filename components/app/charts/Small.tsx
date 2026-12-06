"use client";
import { useState } from "react";
import { scaleLinear } from "d3-scale";
import { line, curveMonotoneX } from "d3-shape";
import { C, fmtPct, fmtInt } from "./theme";
import { useChart, pt, Tooltip, SrTable, Sq } from "./core";
import { cn } from "@/lib/cn";

/* ---------- SegmentBar ---------- */

export type Segment = { label: string; value: number; color?: string };
export type SegmentBarProps = { data: Segment[]; format?: (v: number) => string; title: string };
const SEG = [C.blue, C.s2, "#9AAAB0", "#D3DFDD"];

export function SegmentBar({ data, format = fmtInt, title }: SegmentBarProps) {
  const { ref } = useChart();
  const [hover, setHover] = useState<number | null>(null);
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  return (
    <div ref={ref} data-chart>
      <div className="flex h-4 gap-0.5" role="group" aria-label={title}>
        {data.map((d, i) => d.value > 0 && (
          <span key={d.label} data-barx className="h-full" style={{ flexGrow: d.value, background: d.color ?? SEG[i % 4], opacity: hover == null || hover === i ? 1 : 0.4 }} />
        ))}
        {/* faint track tail, as in P02 */}
        <span aria-hidden className="h-full bg-off-wash" style={{ flexGrow: total * 0.04 }} />
      </div>
      <ul className="mt-5">
        {data.map((d, i) => (
          <li key={d.label} {...pt(i, setHover, `${d.label}: ${format(d.value)}, ${fmtPct(d.value / total)}`)} className={cn("grid grid-cols-[1fr_4rem_4rem] items-center border-b border-line py-2 font-ui text-[13px] text-ink outline-none last:border-0", hover === i && "bg-wash")}>
            <span className="inline-flex items-center gap-2.5"><Sq color={d.color ?? SEG[i % 4]} className="size-2.5" />{d.label}</span>
            <span className="text-right font-mono font-medium tabular-nums">{format(d.value)}</span>
            <span className="text-right font-mono text-[12px] text-ink-2 tabular-nums">{fmtPct(d.value / total)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- StageMix ---------- */

export type StageMixProps = { s1: number; s2: number; s3: number; labels?: boolean; className?: string };

/** Thin 3-colour stage bar for table cells and hub cards. Values are any positive weights. */
export function StageMix({ s1, s2, s3, labels, className }: StageMixProps) {
  const t = s1 + s2 + s3 || 1;
  const parts = [[s1, C.s1], [s2, C.s2], [s3, C.s3]] as const;
  const desc = parts.map(([v], i) => `Stage ${i + 1} ${fmtPct(v / t, 0)}`).join(", ");
  return (
    <div className={cn("min-w-14", className)} role="img" aria-label={desc}>
      <div className="flex h-2 gap-px">
        {parts.map(([v, c], i) => v > 0 && <span key={i} style={{ flexGrow: v, background: c }} />)}
      </div>
      {labels && (
        <div className="mt-1.5 flex gap-3 font-mono text-[10px] text-ink-2 uppercase tabular-nums">
          {parts.map(([v, c], i) => <span key={i} className="inline-flex items-center gap-1"><Sq color={c} className="size-1.5" />Stage {i + 1} · {fmtPct(v / t, 0)}</span>)}
        </div>
      )}
    </div>
  );
}

/* ---------- Sparkline / MiniBars ---------- */

export type SparklineProps = { values: number[]; color?: string; width?: number; height?: number; label: string };

/** Fixed-size trend line with a hollow square on the last point. */
export function Sparkline({ values, color = C.blue, width = 80, height = 24, label }: SparklineProps) {
  const x = scaleLinear().domain([0, values.length - 1]).range([2, width - 5]);
  const y = scaleLinear().domain([Math.min(...values), Math.max(...values)]).range([height - 3, 5]);
  const last = values.length - 1;
  return (
    <svg width={width} height={height} className="block overflow-visible" role="img" aria-label={label}>
      <path d={line<number>().x((_, i) => x(i)).y((v) => y(v)).curve(curveMonotoneX)(values) ?? ""} fill="none" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
      <rect x={x(last) - 3} y={y(values[last]) - 3} width={6} height={6} fill="white" stroke={color} strokeWidth={1.5} />
    </svg>
  );
}

export type MiniBarsProps = { values: number[]; color?: string; height?: number; format?: (v: number) => string; label: string };

/** Small bars (e.g. marginal PD per month for one stage), focusable with a tooltip. */
export function MiniBars({ values, color = C.blue, height = 48, format = (v) => fmtPct(v), label }: MiniBarsProps) {
  const { ref, w } = useChart();
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...values) || 1;
  const bw = w / values.length;
  return (
    <div ref={ref} data-chart className="relative" style={{ height }}>
      {w > 0 && (
        <svg width={w} height={height} className="block" role="group" aria-label={label}>
          {values.map((v, i) => {
            const h = Math.max(1, (v / max) * (height - 2));
            return (
              <g key={i}>
                <rect data-bar x={i * bw + bw * 0.15} y={height - h} width={bw * 0.7} height={h} fill={color} fillOpacity={hover == null || hover === i ? 1 : 0.45} />
                <rect {...pt(i, setHover, `Month ${i + 1}: ${format(v)}`)} x={i * bw} y={0} width={bw} height={height} fill="transparent" />
              </g>
            );
          })}
        </svg>
      )}
      {hover != null && <Tooltip x={hover * bw + bw / 2} y={0} w={w}>Month {hover + 1} · {format(values[hover])}</Tooltip>}
      <SrTable caption={label} head={["Month", "Value"]} rows={values.map((v, i) => [i + 1, format(v)])} />
    </div>
  );
}

/* ---------- EquationTiles ---------- */

export type EquationTile = { label: string; value: string; caption?: string };
export type EquationTilesProps = { tiles: EquationTile[]; operators?: string[] };

/** PD × LGD × EAD = ECL; the last tile is the result (blue wash). */
export function EquationTiles({ tiles, operators = ["×", "×", "="] }: EquationTilesProps) {
  return (
    <div className="flex items-stretch gap-1.5" role="group" aria-label={tiles.map((t, i) => `${t.label} ${t.value}${operators[i] ? ` ${operators[i] === "×" ? "times" : "equals"}` : ""}`).join(" ")}>
      {tiles.map((t, i) => {
        const last = i === tiles.length - 1;
        return (
          <div key={t.label} className="contents">
            <div data-fade className={cn("flex min-w-0 flex-1 flex-col items-center border px-1.5 py-3 text-center", last ? "border-blue bg-wash" : "border-line bg-white")}>
              <span className="font-mono text-[9px] text-ink uppercase">{t.label}</span>
              <span className={cn("mt-3 font-ui text-[20px] leading-none tabular-nums", last ? "text-blue" : "text-ink")}>{t.value}</span>
              {t.caption && <span className="mt-2 font-mono text-[9px] leading-tight text-ink-2">{t.caption}</span>}
            </div>
            {operators[i] && <span aria-hidden className="self-center font-mono text-[13px] text-ink">{operators[i]}</span>}
          </div>
        );
      })}
    </div>
  );
}
