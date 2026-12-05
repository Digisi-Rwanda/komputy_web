"use client";
import { ChevronDown, MoreVertical } from "lucide-react";
import {
  LineChart, StackedBars, GhostBars, SegmentBar, Gauge, Donut, Heatmap, CurveChart, Waterfall, HBar, StageMix, Sparkline, EquationTiles, Sankey, MiniBars,
  C, fmtPct, fmtNum,
} from "@/components/app/charts";
import * as S from "@/components/app/charts/sample";

function Cell({ title, sub, right, children }: { title: string; sub?: string; right?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="flex flex-col border-b border-l border-line bg-white p-6">
      <header className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2.5 font-mono text-[12px] font-medium tracking-wide text-ink uppercase"><span aria-hidden className="size-2 bg-blue" />{title}</h2>
          {sub && <p className="mt-1.5 font-mono text-[11px] text-ink-2">{sub}</p>}
        </div>
        {right}
      </header>
      {children}
    </section>
  );
}

const Stat = ({ v, l }: { v: string; l: string }) => (
  <div className="border-l border-line px-3 py-2 first:border-l-0">
    <div className="font-mono text-[12px] text-ink tabular-nums">{v}</div>
    <div className="font-ui text-[10px] text-ink-2">{l}</div>
  </div>
);

export default function ChartsKitPage() {
  return (
    <main className="mx-auto max-w-[1440px] bg-white font-ui">
      <div className="flex items-center justify-between border border-line px-6 py-5">
        <p className="flex items-center gap-2.5 font-mono text-[12px] tracking-wide text-ink uppercase"><span aria-hidden className="size-2 bg-blue" />Design system · Charts &amp; data visuals · v1</p>
        <h1 className="font-display text-[30px] tracking-tight text-ink">Seeing the numbers</h1>
      </div>
      <div className="grid grid-cols-1 border-r border-line md:grid-cols-2 xl:grid-cols-3">
        <Cell title="Line chart" sub="ECL ÷ exposure, monthly" right={<button className="inline-flex h-7 items-center gap-1.5 border border-line px-2.5 font-mono text-[10px] text-ink uppercase">Last 8 runs <ChevronDown className="size-3" strokeWidth={1.5} /></button>}>
          <div className="mb-3 flex items-center gap-3">
            <span className="font-ui text-[36px] leading-none font-light tracking-tight tabular-nums">2.31%</span>
            <span className="bg-s1-wash px-1.5 py-0.5 font-mono text-[11px] text-s1-ink">▲ 0.04 pts</span>
          </div>
          <LineChart title="Coverage ratio by month" data={S.coverage} highlight={8} format={(v) => fmtPct(v, 1)} legend={["This year", "Last year"]}
            tooltip={(p) => (<><div className="font-medium">{p.label.toUpperCase()} 2026 · {fmtPct(p.value, 2)}</div><div className="text-ink-2">{p.label} 2025 · {fmtPct(p.compare ?? 0, 2)}</div></>)} />
          <div className="mt-4 grid grid-cols-3 border border-line"><Stat v="USD 556.10M" l="Exposure" /><Stat v="48,312" l="Loans" /><Stat v="9" l="Runs" /></div>
        </Cell>

        <Cell title="Total ECL by stage" sub="Last 8 runs · USD">
          <div className="mt-auto"><StackedBars title="Total ECL by stage, last runs" data={S.eclByStage} selected={6} height={300} /></div>
        </Cell>

        <Cell title="Total ECL per run" sub="USD M" right={<button aria-label="More" className="grid size-7 place-items-center border border-line"><MoreVertical className="size-3.5" strokeWidth={1.5} /></button>}>
          <div className="mt-auto">
            <GhostBars title="Total ECL per run" data={S.eclPerRun} highlight={5} height={300} format={(v) => `${fmtNum(v)}M`}
              tooltip={() => (<><div className="font-medium">Q3 2026 · USD 12.85M</div><div className="text-s3">▼ 0.2%</div></>)} />
          </div>
        </Cell>

        <Cell title="Exceptions by category">
          <p className="mb-5 font-ui text-[28px] font-light tracking-tight text-ink">37 exceptions</p>
          <SegmentBar title="Exceptions by category" data={S.exceptions} />
        </Cell>

        <Cell title="Checks passed" sub="This run">
          <Gauge title="Checks passed" value={0.938} label="Checks passed" />
          <div className="mt-6 grid grid-cols-2 border-t border-line pt-3 text-center">
            <div><div className="font-mono text-[13px] tabular-nums">45 / 48</div><div className="font-ui text-[11px] text-ink-2">Passed</div></div>
            <div className="border-l border-line"><div className="inline-flex items-center gap-1.5 font-mono text-[13px]"><span className="size-2 bg-s2" />3</div><div className="font-ui text-[11px] text-ink-2">To review</div></div>
          </div>
        </Cell>

        <Cell title="Stage split" sub="Share of total ECL">
          <Donut title="Stage split of total ECL" data={S.stageSplit} centerEyebrow="USD" centerValue="12.85M" centerLabel="Total ECL" legend={S.stageSplitTable} />
        </Cell>

        <Cell title="PD transition matrix" sub="Corporate · Jan-Apr 2025 · observed">
          <Heatmap title="PD transition matrix, Corporate" rows={S.matrixRows} cols={S.matrixCols} cells={S.matrix} selected={[1, 2]} caption="Cell = P(row → col) next month" />
        </Cell>

        <Cell title="Cumulative PD by starting stage" sub="Corporate · months 1-60">
          <CurveChart title="Cumulative PD by starting stage" curves={S.cumulativePd} initial={12} height={250} />
        </Cell>

        <Cell title="ECL movement" sub="Q2 → Q3 2026 · USD M">
          <Waterfall title="ECL movement Q2 to Q3 2026" data={S.eclMovement} height={250} />
        </Cell>

        <Cell title="ECL by segment" sub="USD">
          <HBar title="ECL by segment" data={S.eclBySegment} />
        </Cell>

        <Cell title="Segment performance">
          <table className="w-full border border-line text-[12px]">
            <thead>
              <tr className="border-b border-line font-ui text-[11px] text-ink">
                <th scope="col" className="px-2 py-2 text-left font-medium">Segment</th><th scope="col" className="px-2 text-left font-medium">Stage mix</th>
                <th scope="col" className="px-2 text-left font-medium">Trend</th><th scope="col" className="px-2 text-right font-medium">ECL</th><th scope="col" className="px-2 text-right font-medium">Δ</th>
              </tr>
            </thead>
            <tbody>
              {S.segmentPerformance.map((r) => (
                <tr key={r.segment} className="border-b border-line last:border-0">
                  <th scope="row" className="px-2 py-3.5 text-left font-ui font-normal text-ink">{r.segment}</th>
                  <td className="px-2"><StageMix s1={r.mix[0]} s2={r.mix[1]} s3={r.mix[2]} className="w-14" /></td>
                  <td className="px-2"><Sparkline values={r.trend} label={`${r.segment} ECL trend`} width={72} /></td>
                  <td className="px-2 text-right font-mono tabular-nums">{r.ecl}</td>
                  <td className="px-2 text-right"><span className={`px-1 font-mono text-[11px] ${r.delta >= 0 ? "bg-s1-wash text-s1-ink" : "bg-s3-wash text-s3-ink"}`}>{r.delta >= 0 ? "▲" : "▼"} {fmtPct(Math.abs(r.delta))}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-5"><StageMix s1={0.71} s2={0.21} s3={0.08} labels /></div>
        </Cell>

        <Cell title="ECL decomposition" sub="LN-2025-COR-008 · PD × LGD × EAD, discounted">
          <EquationTiles tiles={S.eclDecomposition} />
          <p className="mt-4 text-center font-ui text-[11px] text-ink-2">Computed across 12 monthly snapshots.</p>
        </Cell>

        <Cell title="Stage flow" sub="P15 · loans this month → next month">
          <Sankey title="Stage flow this month to next month" left={S.flowLeft} right={S.flowRight} flows={S.stageFlows} />
        </Cell>

        <Cell title="Marginal PD · Stage 2" sub="Months 1-12">
          <MiniBars label="Marginal PD, Stage 2, months 1 to 12" values={S.marginalPd} color={C.s2} height={80} format={(v) => fmtPct(v, 1)} />
          <p className="mt-3 font-mono text-[10px] text-subtle uppercase">Peak 4.0% · month 1</p>
        </Cell>
      </div>
    </main>
  );
}
