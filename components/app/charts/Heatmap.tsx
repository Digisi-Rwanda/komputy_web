"use client";
import { useState } from "react";
import { STAGE_COLORS, shade, fmtPct, fmtNum, fmtInt } from "./theme";
import { pt, Tooltip, SrTable, Sq, useChart } from "./core";

/** p is the probability 0..1 of moving from row to column next month. */
export type MatrixCell = { p: number; amount?: number; count?: number };
export type HeatmapProps = {
  rows: string[];
  cols: string[];
  cells: MatrixCell[][];
  selected?: [number, number];
  /** Square colour per header; defaults to stage colours by index. */
  colors?: string[];
  format?: (v: number) => string;
  caption?: string;
  title: string;
};

export function Heatmap({ rows, cols, cells, selected, colors = [...STAGE_COLORS], format = (v) => (v ? `${fmtNum(v / 1e6, 1)}M` : "0"), caption = "Cell = P(row → col) next month · rows sum to 100%", title }: HeatmapProps) {
  const { ref } = useChart();
  const [hover, setHover] = useState<number | null>(null);
  const n = cols.length;
  const act = hover != null ? [Math.floor(hover / n), hover % n] : selected;
  const amt = (c: MatrixCell) => [c.amount != null && format(c.amount), c.count != null && fmtInt(c.count)].filter(Boolean).join(" · ");
  return (
    <div ref={ref} data-chart className="relative font-mono tabular-nums">
      <div className="mb-1 pl-[calc(1.25rem+4.5rem)] text-center text-[10px] text-ink-2 uppercase">To stage →</div>
      <div className="flex">
        <div className="flex w-5 items-center justify-center">
          <span className="-rotate-90 text-[10px] whitespace-nowrap text-ink-2 uppercase">From stage</span>
        </div>
        <div className="grid flex-1" style={{ gridTemplateColumns: `4.5rem repeat(${n}, minmax(0,1fr))` }}>
          <span />
          {cols.map((c, j) => (
            <span key={c} className="flex items-center justify-center gap-1.5 border-b border-line py-1.5 text-[10px] text-ink uppercase"><Sq color={colors[j]} />{c}</span>
          ))}
          {rows.map((r, i) => (
            <div key={r} className="contents">
              <span className="flex items-center gap-1.5 text-[10px] text-ink uppercase"><Sq color={colors[i]} />{r}</span>
              {cols.map((c, j) => {
                const cell = cells[i][j];
                const on = act?.[0] === i && act?.[1] === j;
                const dark = cell.p > 0.55;
                return (
                  <div
                    key={c}
                    {...pt(i * n + j, setHover, `${r} to ${c}: ${fmtPct(cell.p)}${cell.count != null ? `, ${cell.count} loans` : ""}`, n)}
                    data-fade
                    className={`relative flex h-14 flex-col items-center justify-center border border-white ${on ? "z-10 outline-2 -outline-offset-2 outline-ink" : "outline-none"}`}
                    style={{ background: shade(cell.p * 0.92 + (cell.p > 0 ? 0.04 : 0)) }}
                  >
                    <span className={`text-[13px] font-medium ${dark ? "text-white" : "text-ink"}`}>{fmtPct(cell.p)}</span>
                    <span className={`text-[9px] ${dark ? "text-white/80" : "text-subtle"}`}>{amt(cell)}</span>
                    {on && (
                      <Tooltip x={0} y={0} below className="top-full! left-1/2!">
                        <div className="font-medium uppercase">{r} → {c}</div>
                        <div>{fmtPct(cell.p)}{cell.count != null && ` · ${fmtInt(cell.count)} loans`}{cell.amount != null && ` · USD ${format(cell.amount)}`}</div>
                        <div className="text-subtle">next month</div>
                      </Tooltip>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2 text-[10px] text-ink-2 uppercase">
        <span>0%</span>
        <span aria-hidden className="h-2 w-28 bg-linear-to-r from-white to-blue" />
        <span>100%</span>
        <span className="ml-2 text-subtle">{caption}</span>
      </div>
      <SrTable caption={title} head={["From \\ To", ...cols]} rows={rows.map((r, i) => [r, ...cells[i].map((c) => `${fmtPct(c.p)}${amt(c) ? ` (${amt(c)})` : ""}`)])} />
    </div>
  );
}
