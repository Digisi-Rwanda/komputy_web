"use client";
import { useState } from "react";
import { fmtInt } from "./theme";
import { useChart, pt, Tooltip, SrTable } from "./core";

export type SankeyNode = { label: string; color: string; wash?: string };
export type SankeyFlow = { from: number; to: number; value: number };
export type SankeyProps = { left: SankeyNode[]; right: SankeyNode[]; flows: SankeyFlow[]; leftTitle?: string; rightTitle?: string; unit?: string; height?: number; title: string };

const NW = 44;

/** Two-column flow (e.g. stage this month → next month). Node height ∝ value, min 30px. */
export function Sankey({ left, right, flows, leftTitle = "This month", rightTitle = "Next month", unit = "loans", height = 150, title }: SankeyProps) {
  const { ref, w } = useChart();
  const [hover, setHover] = useState<number | null>(null);
  const tot = (side: "from" | "to", i: number) => flows.filter((f) => f[side] === i).reduce((s, f) => s + f.value, 0);
  const lay = (nodes: SankeyNode[], side: "from" | "to") => {
    const gap = 6;
    const vals = nodes.map((_, i) => tot(side, i));
    const sum = vals.reduce((s, v) => s + v, 0) || 1;
    const free = height - 18 - gap * (nodes.length - 1);
    const hs = vals.map((v) => Math.max(30, (v / sum) * free));
    const k = free / hs.reduce((s, h) => s + h, 0);
    let y = 18;
    return vals.map((v, i) => { const h = hs[i] * k; const n = { y, h, v, off: 0 }; y += h + gap; return n; });
  };
  const L = lay(left, "from");
  const R = lay(right, "to");
  const x1 = w - NW;
  const bands = flows.map((f) => {
    const a = L[f.from], b = R[f.to];
    const ta = a.v ? (f.value / a.v) * a.h : 0, tb = b.v ? (f.value / b.v) * b.h : 0;
    const y0 = a.y + a.off, y1 = b.y + b.off;
    a.off += ta; b.off += tb;
    const m = (NW + x1) / 2;
    return { f, d: `M${NW},${y0}C${m},${y0} ${m},${y1} ${x1},${y1}L${x1},${y1 + tb}C${m},${y1 + tb} ${m},${y0 + ta} ${NW},${y0 + ta}Z`, mid: (y0 + ta / 2 + y1 + tb / 2) / 2 };
  });
  const node = (n: SankeyNode, p: { y: number; h: number; v: number }, x: number, k: string) => (
    <g key={k} data-fade>
      <rect x={x} y={p.y} width={NW} height={p.h} fill={n.wash ?? n.color} stroke={n.color} />
      <text x={x + NW / 2} y={p.y + p.h / 2 - 2} textAnchor="middle" className="fill-ink font-mono text-[10px] font-medium">{n.label}</text>
      <text x={x + NW / 2} y={p.y + p.h / 2 + 10} textAnchor="middle" className="fill-ink font-mono text-[9px]">({fmtInt(p.v)})</text>
    </g>
  );
  const a = hover != null ? bands[hover] : null;
  return (
    <div ref={ref} data-chart className="relative" style={{ height }}>
      {w > 0 && (
        <svg width={w} height={height} className="block" role="group" aria-label={title}>
          <text x={0} y={10} className="fill-ink font-ui text-[11px]">{leftTitle}</text>
          <text x={w} y={10} textAnchor="end" className="fill-ink font-ui text-[11px]">{rightTitle}</text>
          {bands.map((b, i) => (
            <path key={i} {...pt(i, setHover, `${left[b.f.from].label} to ${right[b.f.to].label}: ${b.f.value} ${unit}`)} d={b.d} fill={left[b.f.from].color} fillOpacity={hover === i ? 0.5 : 0.2} />
          ))}
          {left.map((n, i) => node(n, L[i], 0, `l${i}`))}
          {right.map((n, i) => node(n, R[i], x1, `r${i}`))}
        </svg>
      )}
      {a && <Tooltip x={w / 2} y={a.mid - 4} w={w}>{left[a.f.from].label} → {right[a.f.to].label} · {fmtInt(a.f.value)} {unit}</Tooltip>}
      <SrTable caption={title} head={["From", "To", unit]} rows={flows.map((f) => [left[f.from].label, right[f.to].label, f.value])} />
    </div>
  );
}
