"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Download, ExternalLink, Info } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/app/atoms/Button";
import { ProgressBar } from "@/components/app/atoms/Misc";
import { MonoId } from "@/components/app/atoms/Numbers";
import { StatusChip } from "@/components/app/atoms/StatusChip";
import { Segmented } from "@/components/app/molecules/Controls";
import { EquationTiles, GhostBars, LineChart, fmtCompact } from "@/components/app/charts";
import { Cell, EclTabs, linkCls } from "@/components/app/screens/ecl/parts";
import { useRun } from "@/lib/hooks/ecl-runs";
import { useInputs, useLoan, useSegments } from "@/lib/hooks/ecl-results";
import { Crumbs, Fact, GRID, ResultsHeader, TD, TH, computedLine, downloadCsv, fmt, gate, pct, stageStatus } from "./parts";

/** P26 loan drill-down: PD × LGD × EAD = ECL, monthly rundown (LoanDetail.schedule; CHANGE C2 enriches it), trace. */
export function LoanScreen({ id, loanId }: { id: string; loanId: string }) {
  const run = useRun(id);
  const loan = useLoan(id, loanId);
  const segs = useSegments(id);
  const inputs = useInputs(id);
  const [view, setView] = useState<"ecl" | "ead">("ecl");
  const [more, setMore] = useState(false);
  const g = gate([run, loan], "loan");
  if (g) return g;
  const r = run.data!, l = loan.data!;
  const results = `/ecl/runs/${id}/results`;
  const segHref = `${results}/${l.segmentSlug}`;
  const seg = segs.data?.find((s) => s.segment === l.segment);
  const rundown = l.rundown;
  const s3 = l.stage === 3;
  const h = rundown.length;
  const shown = more || h <= 6 ? rundown : [...rundown.slice(0, 3), rundown.at(-1)!];
  const file = (k: string) => inputs.data?.find((f) => f.kind === k)?.name ?? `${k} file`;
  const why = [
    l.collateral ? { t: `Collateral ${fmt(l.collateral, 0)}`, s: `Discounted collateral reduces the loss${l.lgd != null ? `; LGD ${pct(l.lgd, 1)}` : ""}.`, w: 0.35, tone: "s1" as const } : { t: "No collateral", s: `Unsecured${l.lgd != null ? `, so LGD stays at ${pct(l.lgd, 1)}` : ""}.`, w: 0.6, tone: "s3" as const },
    { t: s3 ? "Credit impaired" : h ? `${h} months projected` : "Horizon", s: s3 ? "Stage 3: default has happened, PD is 100%." : h ? `${l.stage === 1 ? "12-month" : "Lifetime"} horizon, M1 to M${h}.` : l.stage === 1 ? "12-month horizon." : "Lifetime horizon.", w: 0.25, tone: "s2" as const },
    { t: `Stage ${l.stage}${l.pdRule ? ` · ${l.pdRule}` : ""}`, s: l.pd != null ? `${l.segment} Stage ${l.stage} PD reaches ${pct(l.pd)}${h ? ` by M${h}` : ""}.` : `PD comes from the ${l.segment} term structure.`, w: 0.15, tone: "blue" as const },
  ];
  const exportSteps = () => downloadCsv(`${l.id}-steps.csv`, ["Month", "EAD", "Marginal PD", "Cumulative PD", "LGD", "Loss", "Discounted ECL"], rundown.map((x) => [x.month, x.ead.toFixed(2), x.marginal.toFixed(6), x.cumulative.toFixed(6), x.lgd.toFixed(6), x.loss.toFixed(2), x.ecl.toFixed(2)]));

  return (
    <div className="mx-auto max-w-[1400px]">
      <ResultsHeader runId={id} runRef={r.ref} runName={r.name} status={r.status} back={segHref} computed={computedLine(r)} />
      <EclTabs active="/ecl/results" />

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Crumbs items={[["All segments", results], [l.segment, segHref], [l.id]]} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h2 className="min-w-0 font-display text-[clamp(1.4rem,3vw,1.9rem)] tracking-[-0.03em] break-all text-ink"><MonoId>{l.id}</MonoId></h2>
        <StatusChip status={stageStatus(l.stage)} />
        <Link href={segHref} className="inline-flex h-6 max-w-56 items-center truncate border border-line-2 px-2 font-mono text-[0.68rem] tracking-[0.05em] text-ink uppercase hover:border-ink">{l.segment}</Link>
        <Button size="sm" onClick={exportSteps} disabledReason={h ? undefined : "No monthly rows for this loan"} className="ml-auto">Download loan steps · .csv <Download strokeWidth={1.5} className="size-3.5" /></Button>
      </div>

      <dl className={cn(GRID, "mt-3 grid-cols-2 md:grid-cols-3 xl:grid-cols-6")}>
        <Fact label="Customer">{l.customer}</Fact>
        <Fact label="Outstanding">{fmt(l.outstanding)}</Fact>
        <Fact label="Discounted collateral">{l.collateral ? fmt(l.collateral) : "0.00 (unsecured)"}</Fact>
        <Fact label="EIR">{l.eir != null ? pct(l.eir, 2) : "-"}</Fact>
        <Fact label="Reporting date">{l.reportingDate}</Fact>
        <Fact label="Treatment">{l.treatment ?? (s3 ? "Credit impaired" : `Stage ${l.stage}`)}</Fact>
      </dl>

      <div className="mt-3 grid gap-3 xl:grid-cols-[1fr_340px]">
        <div className="grid min-w-0 gap-3">
          <Cell title="ECL decomposition" sub={s3 ? "Exposure × LGD: Stage 3 loans are already in default" : `PD × LGD × EAD, discounted · ${l.stage === 1 ? "12-month ECL because the loan is Stage 1" : "lifetime ECL because the loan is Stage 2"}`}>
            <div className="overflow-x-auto"><div className="min-w-[520px]">
              <EquationTiles tiles={[
                { label: s3 ? "PD" : l.stage === 1 ? "PD · 12-month" : "PD · lifetime", value: l.pd != null ? pct(l.pd) : "-", caption: s3 ? "in default" : h ? `Stage ${l.stage} · cumulative to M${h}` : "no monthly rows kept" },
                { label: "LGD", value: l.lgd != null ? pct(l.lgd, 1) : "-", caption: l.collateral ? "after collateral & cure" : "unsecured · after cure" },
                { label: "EAD", value: fmtCompact(s3 || l.avgEad == null ? l.outstanding : l.avgEad), caption: s3 || l.avgEad == null ? "outstanding" : `avg exposure over ${h} months` },
                { label: "ECL", value: fmt(l.ecl), caption: `${r.currency} · this loan` },
              ]} />
            </div></div>
            {l.preCap != null && <p className="mt-3 border border-s2/30 bg-s2-wash px-3 py-2 font-ui text-xs text-ink">Capped at outstanding: the engine computed {fmt(l.preCap)}, {fmt(l.preCap - l.ecl)} was removed. <Link href={`/ecl/runs/${id}/exceptions?cat=ecl_cap`} className="text-blue underline">See exception</Link></p>}
          </Cell>

          <Cell title="Monthly rundown" sub={h ? `M1-M${h} · ${l.stage === 1 ? "12-month horizon" : "lifetime to maturity"}` : undefined} right={h > 1 ? <Segmented size="sm" label="Series" value={view} onChange={setView} items={[{ value: "ecl", label: "ECL" }, { value: "ead", label: "EAD" }]} /> : undefined}>
            {h === 0 ? (
              <p className="font-ui text-sm text-body">The engine didn&apos;t keep monthly rows for this loan, so only the totals above are available. Download the contractual rundown from <Link href={`/ecl/runs/${id}/audit?tab=outputs`} className="text-blue underline">Outputs</Link> for every month.</p>
            ) : (
              <>
                {h > 1 && (view === "ecl"
                  ? <GhostBars title="Discounted ECL by month" data={rundown.map((x) => ({ label: x.month, value: x.ecl }))} highlight={0} height={200} format={(v) => fmt(v, 0)} />
                  : <LineChart title="EAD by month" area data={rundown.map((x) => ({ label: x.month, value: x.ead }))} highlight={0} height={200} format={(v) => fmtCompact(v)} />)}
                <div className="-mx-5 mt-4 overflow-x-auto">
                  <table className="w-full min-w-[560px] font-mono text-[0.8rem] text-ink tabular-nums">
                    <caption className="sr-only">Monthly rundown for {l.id}</caption>
                    <thead><tr className="border-y border-line bg-fill">{["Month", "EAD", "Marginal PD", "Cumulative PD", "Discounted ECL"].map((c, k) => <th key={c} scope="col" className={cn(TH, k ? "text-right" : "pl-5", k === 4 && "pr-5")}>{c}</th>)}</tr></thead>
                    <tbody>
                      {shown.map((x, i) => (
                        <tr key={`${x.month}-${i}`} className="border-b border-line">
                          <th scope="row" className={cn(TD, "pl-5 text-left font-normal")}>{x.month}</th>
                          <td className={cn(TD, "text-right")}>{fmt(x.ead, 0)}</td>
                          <td className={cn(TD, "text-right")}>{pct(x.marginal, 3)}</td>
                          <td className={cn(TD, "text-right")}>{pct(x.cumulative, 3)}</td>
                          <td className={cn(TD, "pr-5 text-right")}>{fmt(x.ecl)}</td>
                        </tr>
                      ))}
                      {shown.length < h && (
                        <tr className="border-b border-line"><td colSpan={5} className="py-1.5 text-center">
                          <button type="button" onClick={() => setMore(true)} className={linkCls}>Show {h - shown.length} more rows</button>
                        </td></tr>
                      )}
                    </tbody>
                    <tfoot><tr className="bg-fill font-medium"><th scope="row" className={cn(TD, "pl-5 text-left")}>Total</th><td colSpan={3} /><td className={cn(TD, "pr-5 text-right")}>{fmt(l.ecl)}</td></tr></tfoot>
                  </table>
                </div>
              </>
            )}
          </Cell>
        </div>

        <div className="grid h-fit gap-3">
          <Cell title="Why this number">
            <ol className="grid gap-4">
              {why.map((w, k) => (
                <li key={k} className="font-ui text-sm">
                  <p className="text-ink"><span className="mr-1.5 font-mono text-body">{k + 1}.</span><b className="font-medium">{w.t}</b></p>
                  <p className="mt-0.5 text-xs text-body">{w.s}</p>
                  <div className="mt-2 flex items-center gap-3"><ProgressBar value={w.w * 100} tone={w.tone} label={`Weight ${pct(w.w, 0)}`} className="flex-1" /><span className="font-mono text-xs text-ink tabular-nums">{pct(w.w, 0)}</span></div>
                </li>
              ))}
            </ol>
          </Cell>
          {seg && seg.ecl > 0 && (
            <Cell title="Share of segment">
              <p className="font-ui text-sm text-ink tabular-nums">{pct(l.ecl / seg.ecl, 1)} of {l.segment} ECL ({fmt(l.ecl)} of {fmt(seg.ecl)})</p>
              <ProgressBar value={Math.min(100, (l.ecl / seg.ecl) * 100)} label={`${l.id} share of ${l.segment} ECL`} className="mt-2" />
            </Cell>
          )}
          <Cell title="Trace">
            <ul className="grid gap-2 font-ui text-sm">
              {[
                [`PD · ${l.segment} transition matrix`, segHref],
                [`LGD · ${file("LGD")} · ${l.customer}`, `/ecl/runs/${id}/audit?tab=inputs`],
                [`EAD · ${file("EAD")}`, `/ecl/runs/${id}/audit?tab=inputs`],
                [`Engine ${r.engine} · methodology`, `/ecl/runs/${id}/audit?tab=methodology`],
              ].map(([t, href]) => <li key={t} className="min-w-0"><Link href={href} className="inline-flex max-w-full items-center gap-2 text-blue hover:underline focus-visible:outline-2 focus-visible:outline-blue"><ExternalLink aria-hidden strokeWidth={1.5} className="size-3.5 shrink-0" /><span className="truncate">{t}</span></Link></li>)}
            </ul>
            <p className="mt-4 flex gap-2 border border-line-blue bg-wash p-3 font-ui text-sm text-ink"><Info aria-hidden strokeWidth={1.5} className="size-4 shrink-0 text-blue" />Re-running on the same files reproduces this exactly.</p>
          </Cell>
        </div>
      </div>

      <Link href={segHref} className={cn(linkCls, "mt-5")}><ArrowLeft className="size-3.5" /> All {l.segment} loans</Link>
    </div>
  );
}
