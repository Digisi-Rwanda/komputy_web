"use client";
import { useState } from "react";
import { scaleLinear, scalePoint } from "d3-scale";
import { area as d3area, line, curveMonotoneX } from "d3-shape";
import { C, fmtPct } from "./theme";
import { useChart, pt, Tooltip, SrTable, Sq } from "./core";

export type LinePoint = { label: string; value: number; compare?: number };
export type LineChartProps = {
  data: LinePoint[];
  height?: number;
  area?: boolean;
  /** Index whose x label shows as the blue pill when nothing is hovered. */
  highlight?: number;
  format?: (v: number) => string;
  /** Tooltip line labels, e.g. ["Sep 2026", "Sep 2025"] → builder per point. */
  tooltip?: (p: LinePoint, i: number) => React.ReactNode;
  legend?: [string, string];
  title: string;
};

const M = { t: 12, r: 8, b: 24, l: 36 };

export function LineChart({ data, height = 170, area, highlight, format = (v) => fmtPct(v, 1), tooltip, legend, title }: LineChartProps) {
  const { ref, w } = useChart();
  const [active, setActive] = useState<number | null>(null);
  const vals = data.flatMap((d) => (d.compare == null ? [d.value] : [d.value, d.compare]));
  const y = scaleLinear().domain([Math.min(...vals), Math.max(...vals)]).nice(2).range([height - M.b, M.t]);
  const x = scalePoint<number>().domain(data.map((_, i) => i)).range([M.l + 6, w - M.r - 6]);
  const ticks = y.ticks(2).slice(-3);
  // x labels that fit: every k-th one, k from the widest label (10px mono is about 6.2px a character) and the space per point
  const labelW = Math.max(0, ...data.map((d) => d.label.length)) * 6.2 + 10;
  const every = Math.max(1, Math.ceil(labelW / Math.max(1, x.step())));
  const shown = (i: number) => i % every === 0;
  const ln = line<number>().x((_, i) => x(i)!).y((v) => y(v)).curve(curveMonotoneX);
  const hasCmp = data.some((d) => d.compare != null);
  const pill = active ?? highlight;
  const a = active != null ? data[active] : null;

  return (
    <div>
      <div ref={ref} data-chart className="relative" style={{ height }}>
        {w > 0 && (
          <svg width={w} height={height} className="block overflow-visible" aria-hidden={false} role="group" aria-label={title}>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={M.l} x2={w - M.r} y1={y(t)} y2={y(t)} stroke={C.line} />
                <text x={0} y={y(t) + 3} className="fill-subtle font-mono text-[10px] tabular-nums">{format(t)}</text>
              </g>
            ))}
            {area && <path data-fade d={d3area<number>().x((_, i) => x(i)!).y0(height - M.b).y1((v) => y(v)).curve(curveMonotoneX)(data.map((d) => d.value)) ?? ""} fill={C.blue} fillOpacity={0.08} />}
            {hasCmp && <path data-fade d={ln(data.map((d) => d.compare ?? d.value)) ?? ""} fill="none" stroke={C.blueSoft} strokeWidth={2} strokeDasharray="4 4" strokeLinejoin="round" />}
            <path data-line d={ln(data.map((d) => d.value)) ?? ""} fill="none" stroke={C.blue} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
            {data.map((d, i) => (
              <g key={i}>
                {pill === i ? (
                  <g>
                    <rect x={x(i)! - (d.label.length * 6.2 + 8) / 2} y={height - 17} width={d.label.length * 6.2 + 8} height={15} fill={C.blue} />
                    <text x={x(i)} y={height - 6.5} textAnchor="middle" className="fill-white font-mono text-[10px] uppercase">{d.label}</text>
                  </g>
                ) : pill != null && Math.abs(pill - i) < every ? null : !shown(i) ? null : (
                  <text x={x(i)} y={height - 6.5} textAnchor="middle" className="fill-subtle font-mono text-[10px]">{d.label}</text>
                )}
                <rect {...pt(i, setActive, `${d.label}: ${format(d.value)}`)} x={x(i)! - x.step() / 2} y={M.t} width={x.step()} height={height - M.t - M.b} fill="transparent" />
              </g>
            ))}
            {a && active != null && (
              <g pointerEvents="none">
                <line x1={x(active)} x2={x(active)} y1={M.t} y2={height - M.b} stroke={C.muted} strokeDasharray="3 3" />
                {a.compare != null && <rect x={x(active)! - 3} y={y(a.compare) - 3} width={6} height={6} fill="white" stroke={C.blueSoft} strokeWidth={1.5} />}
                <rect x={x(active)! - 5} y={y(a.value) - 5} width={10} height={10} fill="white" stroke={C.blue} strokeWidth={2} />
              </g>
            )}
          </svg>
        )}
        {a && active != null && (
          <Tooltip x={x(active)!} y={Math.min(y(a.value), a.compare != null ? y(a.compare) : Infinity) - 6} w={w}>
            {tooltip ? tooltip(a, active) : (
              <>
                <div className="font-medium">{a.label} · {format(a.value)}</div>
                {a.compare != null && <div className="text-subtle">Previous · {format(a.compare)}</div>}
              </>
            )}
          </Tooltip>
        )}
      </div>
      {legend && (
        <div className="mt-2 flex justify-center gap-5 font-ui text-[11px] text-subtle">
          <span className="inline-flex items-center gap-1.5"><Sq color={C.blue} />{legend[0]}</span>
          {hasCmp && <span className="inline-flex items-center gap-1.5"><span aria-hidden className="inline-block size-2 border border-dashed border-blue-soft" />{legend[1]}</span>}
        </div>
      )}
      <SrTable caption={title} head={["Period", legend?.[0] ?? "Value", ...(hasCmp ? [legend?.[1] ?? "Comparison"] : [])]} rows={data.map((d) => [d.label, format(d.value), ...(hasCmp ? [d.compare == null ? "-" : format(d.compare)] : [])])} />
    </div>
  );
}
