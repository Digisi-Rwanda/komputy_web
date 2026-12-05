"use client";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { C, Donut, StageMix } from "@/components/app/charts";
import type { SegmentV, StageV } from "@/lib/app/adapters/ecl";
import { fmt, M, pct, TD, TH } from "./parts";

type Stages = Pick<StageV, "stage" | "ecl" | "outstanding" | "coverage">[];
type SegRows = SegmentV[];
export type Totals = { ecl: number; outstanding: number; loans: number; coverage: number };

/** Donut + stage table (P24/P25/P27 "Stage split"). */
export function StageSplit({ stages, total, currency = "USD" }: { stages: Stages; total: number; currency?: string }) {
  if (!total) return <p className="font-ui text-sm text-body">No ECL in this view yet.</p>;
  return (
    <Donut
      title="Share of total ECL by stage"
      data={stages.map((s) => ({ label: `Stage ${s.stage}`, value: s.ecl, color: [C.s1, C.s2, C.s3][s.stage - 1] }))}
      centerEyebrow={currency}
      centerValue={M(total)}
      centerLabel="Total ECL"
      format={(v) => pct(v, 1)}
      legend={{ head: ["Stage", "Exposure", "ECL", "Coverage"], rows: stages.map((s) => [`Stage ${s.stage}`, M(s.outstanding), M(s.ecl), pct(s.coverage)]) }}
    />
  );
}

/** Segment table with stage mix; rows link to the segment drill-down when `base` is given. */
export function SegmentTable({ rows, total, base, delta, caption }: { rows: SegRows; total: Totals; base?: string; delta?: boolean; caption: string }) {
  return (
    <div className="-mx-5 overflow-x-auto">
      <table className="w-full min-w-[640px] font-mono text-[0.8rem] text-ink tabular-nums">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-y border-line bg-fill">
            <th scope="col" className={cn(TH, "pl-5")}>Segment</th>
            <th scope="col" className={TH}><span title="Share of ECL by stage">Stage mix</span></th>
            <th scope="col" className={cn(TH, "text-right")}>Outstanding</th>
            <th scope="col" className={cn(TH, "text-right")}>ECL</th>
            <th scope="col" className={cn(TH, "text-right")}>Coverage</th>
            <th scope="col" className={cn(TH, "text-right", !delta && "pr-5")}>Loans</th>
            {delta && <th scope="col" className={cn(TH, "pr-5 text-right")}>Δ vs prior</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.segment} className={cn("border-b border-line", base && "relative hover:bg-wash")}>
              <th scope="row" className={cn(TD, "max-w-56 truncate pl-5 text-left font-ui font-normal")} title={r.segment}>
                {base ? (
                  <Link href={`${base}/${r.slug}`} className="text-blue after:absolute after:inset-0 hover:underline focus-visible:outline-2 focus-visible:outline-blue">{r.segment}</Link>
                ) : r.segment}
              </th>
              <td className={TD}><StageMix s1={r.mix[0]} s2={r.mix[1]} s3={r.mix[2]} className="w-24" /></td>
              <td className={cn(TD, "text-right")}>{fmt(r.outstanding)}</td>
              <td className={cn(TD, "text-right")}>{fmt(r.ecl)}</td>
              <td className={cn(TD, "text-right")}>{pct(r.coverage)}</td>
              <td className={cn(TD, "text-right", !delta && "pr-5")}>{r.loans.toLocaleString("en-US")}</td>
              {delta && (
                <td className={cn(TD, "pr-5 text-right")}>
                  <span className="inline-flex items-center gap-2">
                    {r.deltaPts == null ? <span className="text-subtle" aria-label="new segment">-</span> : <span className={r.deltaPts >= 0 ? "text-s1-ink" : "text-bad"}>{r.deltaPts >= 0 ? "▲" : "▼"} {fmt(Math.abs(r.deltaPts), 1)} pts</span>}
                    {base && <ChevronRight aria-hidden className="size-3.5 text-subtle" />}
                  </span>
                </td>
              )}
            </tr>
          ))}
          {!rows.length && (
            <tr><td colSpan={7} className="px-5 py-8 text-center font-ui text-sm text-body">No loans match these filters.</td></tr>
          )}
        </tbody>
        <tfoot>
          <tr className="border-b border-line bg-fill font-medium">
            <th scope="row" className={cn(TD, "pl-5 text-left font-ui")}>{base ? "All segments" : "Total"}</th>
            <td className={TD}><StageMix s1={rows.reduce((a, r) => a + r.mix[0], 0)} s2={rows.reduce((a, r) => a + r.mix[1], 0)} s3={rows.reduce((a, r) => a + r.mix[2], 0)} className="w-24" /></td>
            <td className={cn(TD, "text-right")}>{fmt(total.outstanding)}</td>
            <td className={cn(TD, "text-right")}>{fmt(total.ecl)}</td>
            <td className={cn(TD, "text-right")}>{pct(total.coverage)}</td>
            <td className={cn(TD, "text-right", !delta && "pr-5")}>{total.loans.toLocaleString("en-US")}</td>
            {delta && <td className={cn(TD, "pr-5 text-right text-subtle")}>-</td>}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

/** Horizontal share bars (P24 "ECL by segment", P44 mobile). */
export function ShareBars({ rows, total }: { rows: { label: string; value: number }[]; total: number }) {
  if (!rows.length) return <p className="font-ui text-sm text-body">No segments in this view.</p>;
  return (
    <ul className="grid gap-3">
      {rows.map((r) => (
        <li key={r.label} className="grid grid-cols-[5.5rem_1fr_auto] items-center gap-3 font-ui text-sm text-ink sm:grid-cols-[7rem_1fr_9rem_3.5rem]">
          <span className="truncate" title={r.label}>{r.label}</span>
          <span className="h-3 bg-fill" role="img" aria-label={`${r.label} ${pct(total ? r.value / total : 0, 1)} of total`}>
            <span className="block h-full bg-blue" style={{ width: `${total ? (r.value / total) * 100 : 0}%` }} />
          </span>
          <span className="text-right font-mono text-[0.8rem] tabular-nums max-sm:hidden">{fmt(r.value)}</span>
          <span className="text-right font-mono text-[0.8rem] text-body tabular-nums">{pct(total ? r.value / total : 0, 1)}</span>
        </li>
      ))}
    </ul>
  );
}
