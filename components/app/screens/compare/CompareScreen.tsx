"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeftRight, ArrowRight, Download, FileText, Search } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/app/atoms/Button";
import { Select } from "@/components/app/atoms/Field";
import { StatusChip } from "@/components/app/atoms/StatusChip";
import { Avatar } from "@/components/app/atoms/Misc";
import { Banner, EmptyState } from "@/components/app/molecules/Cards";
import { toast } from "@/components/app/molecules/Toast";
import { Waterfall, fmtCompact, fmtInt, fmtNum, fmtSigned, shade } from "@/components/app/charts";
import { useCompare, useComputedRuns, useGenerateReport } from "@/lib/hooks/ecl-module";
import type { CompareView, ModRun } from "@/lib/app/adapters/module";
import { Cell, EclHeader, linkCls } from "@/components/app/screens/ecl/parts";
import { PageSkeleton } from "@/components/app/screens/locked/ModuleParts";
import { SampleBanner } from "@/components/app/screens/get-started/SampleBanner";

const GRID = "grid [&>*]:-mr-px [&>*]:-mb-px";
const sign = (v: number) => (v > 0 ? "text-bad" : v < 0 ? "text-s1-ink" : "text-body"); // ECL up = bad
export const TH = "h-9 border-b border-line px-3 text-left font-mono text-[0.68rem] font-normal tracking-[0.05em] text-body uppercase whitespace-nowrap";
export const TD = "h-10 border-b border-line px-3 whitespace-nowrap";
const pctOf = (d: number, base: number | null) => (base ? (d / base) * 100 : undefined);

/** ?a=&b= take run ids (or refs). Defaults: B = latest computed run, A = the one before it. */
export function CompareScreen({ qa, qb }: { qa?: string; qb?: string }) {
  const router = useRouter();
  const runsQ = useComputedRuns();
  const runs = useMemo(() => runsQ.data ?? [], [runsQ.data]);
  const find = (x?: string) => (x ? runs.find((r) => r.id === x || r.ref === x.toUpperCase()) : undefined);
  const same = !!qa && !!qb && (find(qa)?.id ?? qa) === (find(qb)?.id ?? qb);
  const missing = [qa, qb].filter((x): x is string => !!x && !find(x));
  const fallback = missing.length > 0 || same;
  const a = (!fallback && find(qa)) || runs[1];
  const b = (!fallback && find(qb)) || runs[0];
  const cmp = useCompare(a?.id, b?.id);
  const report = useGenerateReport();
  const go = (na: string, nb: string) => router.push(`/ecl/compare?a=${na}&b=${nb}`);

  if (runsQ.isPending) return <PageSkeleton />;
  if (runsQ.isError) return <CompareError msg={runsQ.error.message} retry={() => runsQ.refetch()} />;
  if (runs.length < 2 || !a || !b) return <CompareEmpty runs={runs} />;

  const exportCmp = () =>
    report.mutate({ runId: b.id, kind: "rollforward", format: "xlsx", compareRunId: a.id }, {
      onSuccess: (ok) => toast(ok ? "Roll-forward downloaded" : "Still preparing. It will appear in Reports when ready."),
      onError: (e) => toast(e.message),
    });
  const ea = a.totalEcl ?? 0, eb = b.totalEcl ?? 0, dEcl = eb - ea;
  const c = cmp.data;

  return (
    <div className="mx-auto max-w-[1400px] pb-24" aria-busy={cmp.isFetching}>
      <SampleBanner run={b.sample ? b : a.sample ? a : null} />
      <EclHeader
        title="Compare runs"
        sub="See what moved between two runs, and why."
        actions={
          <>
            <Button onClick={exportCmp} loading={report.isPending}>
              Export comparison <Download strokeWidth={1.5} className="size-3.5" />
            </Button>
            <Button href={`/ecl/reports?run=${b.id}`}>Save as report</Button>
          </>
        }
      />

      {missing.length > 0 && (
        <Banner tone="warning" className="mt-5">
          <b>{missing.join(" and ")}</b> {missing.length > 1 ? "were" : "was"} not found or has no results. Showing {a.ref} → {b.ref} instead.
        </Banner>
      )}
      {same && <Banner tone="warning" className="mt-5">A run can’t be compared with itself. Showing {a.ref} → {b.ref} instead.</Banner>}

      <div className="mt-5 grid items-stretch gap-3 lg:grid-cols-[1fr_auto_1fr]">
        <Picker side="A · Base" r={a} runs={runs} other={b.id} onPick={(id) => go(id, b.id)} />
        <div className="grid place-items-center">
          <Button variant="icon" aria-label={`Swap: compare ${b.ref} to ${a.ref}`} onClick={() => go(b.id, a.id)} className="size-10 text-blue">
            <ArrowLeftRight strokeWidth={1.5} className="size-4 max-lg:rotate-90" />
          </Button>
        </div>
        <Picker side="B · Compare" r={b} runs={runs} other={a.id} onPick={(id) => go(a.id, id)} accent />
      </div>

      {a.engine !== b.engine && (
        <Banner tone="warning" className="mt-3" action={<Link href={`/ecl/runs/${b.id}/audit`} className={linkCls}>What changed <ArrowRight className="size-3" /></Link>}>
          Different engine versions ({a.engine} → {b.engine}). Part of the remeasurement may come from methodology changes, not the book.
        </Banner>
      )}

      <div className={cn(GRID, "mt-3 grid-cols-2 lg:grid-cols-4")}>
        <Kpi label="Total ECL" from={fmtNum(ea)} to={fmtNum(eb)} delta={fmtSigned(dEcl)} pct={pctOf(dEcl, ea)} tone={sign(dEcl)} />
        <Kpi label="Coverage" from={`${fmtNum(a.coverage ?? 0)}%`} to={`${fmtNum(b.coverage ?? 0)}%`} delta={`${fmtSigned((b.coverage ?? 0) - (a.coverage ?? 0))} pts`} tone={sign((b.coverage ?? 0) - (a.coverage ?? 0))} />
        <Kpi label="Exposure" from={`${a.currency} ${fmtCompact(a.exposure ?? 0)}`} to={`${b.currency} ${fmtCompact(b.exposure ?? 0)}`} delta={`${fmtSigned(((b.exposure ?? 0) - (a.exposure ?? 0)) / 1e6)}M`} pct={pctOf((b.exposure ?? 0) - (a.exposure ?? 0), a.exposure)} tone="text-blue" />
        <Kpi label="Loans" from={fmtInt(a.loans)} to={fmtInt(b.loans)} delta={fmtSigned(b.loans - a.loans, 0)} tone="text-blue" />
      </div>

      {cmp.isError ? (
        <CompareError msg={cmp.error.message} retry={() => cmp.refetch()} inline />
      ) : !c ? (
        <Cell className="mt-3"><div className="h-64 animate-pulse bg-skeleton" aria-label="Loading comparison" /></Cell>
      ) : (
        <>
          <Cell className="mt-3" title={<>ECL movement A → B</>} sub={`${b.currency} · ${a.ref} → ${b.ref} · steps sum to ${fmtSigned(c.closing - c.opening)}`}>
            <div className="overflow-x-auto"><div className="min-w-[560px]">
              <Waterfall data={[{ label: "Opening", value: c.opening, total: true }, ...c.steps, { label: "Closing", value: c.closing, total: true }]} height={230} title={`ECL movement from ${a.ref} to ${b.ref}`} />
            </div></div>
          </Cell>
          <div className={cn(GRID, "mt-3 grid-cols-1 xl:grid-cols-2")}>
            <Migration m={c.migration} labels={c.migrationLabels} a={a.ref} b={b.ref} />
            <Segments c={c} />
          </div>
          <Movers c={c} bId={b.id} />
          <p className="mt-3 font-ui text-sm text-body">
            All loan-level changes: <Link href={`/ecl/runs/${b.id}/results`} className={linkCls}>{b.ref} results <ArrowRight className="size-3" /></Link>
          </p>
        </>
      )}

      {b.status === "needs_review" && (
        <div className="sticky bottom-0 z-20 mt-6 flex flex-wrap items-center gap-3 border border-line bg-white px-4 py-3 max-sm:-mx-4">
          <Avatar name={b.createdBy} tone="blue" />
          <div className="min-w-0 flex-1 basis-60 font-ui text-sm">
            <p className="text-ink">Submitted by {b.createdBy} for sign off</p>
            <p className="text-xs text-body">Signing off locks {b.ref} and its results. Your name and time are recorded in the audit trail.</p>
          </div>
          <Button href={`/ecl/runs/${b.id}?return=1`}>Return with comments</Button>
          <Button variant="primary" href={`/ecl/runs/${b.id}?signoff=1`}>Sign off</Button>
        </div>
      )}
    </div>
  );
}

function Picker({ side, r, runs, other, onPick, accent }: { side: string; r: ModRun; runs: ModRun[]; other: string; onPick: (id: string) => void; accent?: boolean }) {
  return (
    <div className={cn("relative min-w-0 border bg-white p-4", accent ? "border-blue border-t-2" : "border-line")}>
      <label className="block">
        <span className={cn("font-mono text-[0.68rem] tracking-[0.05em] uppercase", accent ? "text-blue" : "text-body")}>{side}</span>
        <Select value={r.id} onChange={(e) => onPick(e.target.value)} className="mt-1.5 [&_select]:truncate [&_select]:font-ui [&_select]:font-medium">
          {runs.map((x) => (
            <option key={x.id} value={x.id} disabled={x.id === other}>{x.ref} · {x.name}{x.sample ? " (sample)" : ""}</option>
          ))}
        </Select>
      </label>
      <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-ui text-xs text-body">
        <StatusChip status={r.status} />
        <span>Reporting {r.reportingDate} · engine {r.engine} · {r.signedOff ? `signed off ${r.signedOff}${r.reviewer ? ` by ${r.reviewer}` : ""}` : `updated ${r.updated} by ${r.createdBy}`}</span>
      </p>
    </div>
  );
}

function Kpi({ label, from, to, delta, pct, tone, foot }: { label: string; from: string; to: string; delta: string; pct?: number; tone: string; foot?: React.ReactNode }) {
  return (
    <Cell as="div" className="p-4">
      <p className="font-ui text-sm text-ink">{label}</p>
      <p className="mt-1 font-mono text-sm text-ink tabular-nums">{from} <span aria-label="to">→</span> {to}</p>
      <p className={cn("mt-1 font-display text-[1.4rem] leading-tight tracking-[-0.02em] tabular-nums", tone)}>
        {delta}
        {pct != null && <span className="ml-2 font-mono text-sm">{pct >= 0 ? "▲" : "▼"} {fmtNum(Math.abs(pct))}%</span>}
      </p>
      {foot && <p className="mt-0.5 font-ui text-xs text-body">{foot}</p>}
    </Cell>
  );
}

/** 4x4: rows = stage in A then "New in B", cols = stage in B then "Derecognised" (server labels). */
function Migration({ m, labels, a, b }: { m: number[][]; labels: CompareView["migrationLabels"]; a: string; b: string }) {
  const max = Math.max(1, ...m.flat());
  const colTot = labels.cols.map((_, c) => m.reduce((t, r) => t + (r[c] ?? 0), 0));
  const both = m.slice(0, 3).reduce((t, r) => t + r.slice(0, 3).reduce((x, y) => x + y, 0), 0);
  return (
    <Cell title={<>Stage migration A → B</>} sub="Loan counts · rows = stage in A, columns = stage in B">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] font-mono text-[0.75rem] text-ink tabular-nums">
          <caption className="sr-only">Loans by stage in {a} (rows) and {b} (columns)</caption>
          <thead><tr><th className={TH} />{labels.cols.map((l, i) => <th key={l} scope="col" className={TH}>{i === 0 ? `B: ${l}` : l}</th>)}</tr></thead>
          <tbody>
            {m.map((row, r) => (
              <tr key={r}>
                <th scope="row" className={cn(TD, "text-left font-normal")}>{r < 3 ? `A: ${labels.rows[r]}` : labels.rows[r]}</th>
                {row.map((n, c) => {
                  const v = Math.sqrt(n / max);
                  return (
                    <td key={c} className={cn(TD, "h-12 border-l text-center", r === c && r < 3 && "outline outline-1 -outline-offset-1 outline-blue/40")} style={{ background: shade(v * 0.55) }}>
                      <span className={v > 0.75 ? "text-white" : ""}>{fmtInt(n)}</span>
                    </td>
                  );
                })}
              </tr>
            ))}
            <tr><th scope="row" className={cn(TD, "text-left font-medium")}>Total</th>{colTot.map((t, i) => <td key={i} className={cn(TD, "border-l text-center font-medium")}>{fmtInt(t)}</td>)}</tr>
          </tbody>
        </table>
      </div>
      {!both && <p className="mt-3 font-ui text-sm text-body">No loan appears in both runs, so nothing migrated. The movement is all new and derecognised loans.</p>}
    </Cell>
  );
}

function Movers({ c, bId }: { c: CompareView; bId: string }) {
  const [q, setQ] = useState("");
  const [dir, setDir] = useState<"up" | "down">("up");
  const rows = c.movers.filter((m) => (dir === "up" ? m.delta > 0 : m.delta < 0) && `${m.loanId} ${m.segment}`.toLowerCase().includes(q.trim().toLowerCase()));
  const st = (s: number | null, gone: string) => (s == null ? gone : `S${s}`);
  return (
    <Cell className="mt-3" title="Top movers" sub="The 20 loans whose ECL moved most between the runs"
      right={
        <div className="flex flex-wrap gap-2">
          <div role="group" aria-label="Direction" className="flex">
            {(["up", "down"] as const).map((d) => (
              <Button key={d} size="sm" variant={dir === d ? "primary" : undefined} aria-pressed={dir === d} onClick={() => setDir(d)}>{d === "up" ? "Increases" : "Decreases"}</Button>
            ))}
          </div>
          <label className="relative flex items-center">
            <Search aria-hidden strokeWidth={1.5} className="pointer-events-none absolute left-2.5 size-3.5 text-body" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Loan or segment…" aria-label="Search movers" className="h-8 w-44 border border-line-2 bg-white pr-2 pl-8 font-ui text-xs outline-none focus:border-blue" />
          </label>
        </div>
      }>
      <div className="-mx-5 overflow-x-auto">
        <table className="w-full min-w-[640px] font-mono text-[0.75rem] text-ink tabular-nums">
          <thead><tr>{["Loan", "Segment", "Stage A → B", "ECL A", "ECL B", "Δ"].map((h, i) => <th key={h} scope="col" className={cn(TH, i > 2 && "text-right")}>{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((m) => (
              <tr key={m.loanId}>
                <th scope="row" className={cn(TD, "text-left font-normal")}><Link href={`/ecl/runs/${bId}/results/loans/${encodeURIComponent(m.loanId)}`} className="text-blue hover:underline">{m.loanId}</Link></th>
                <td className={cn(TD, "max-w-48 truncate font-ui")} title={m.segment}>{m.segment}</td>
                <td className={TD}>{st(m.stageA, "New")} → {st(m.stageB, "Derecognised")}</td>
                <td className={cn(TD, "text-right")}>{fmtNum(m.eclA)}</td>
                <td className={cn(TD, "text-right")}>{fmtNum(m.eclB)}</td>
                <td className={cn(TD, "text-right", sign(m.delta))}>{fmtSigned(m.delta)}</td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={6} className="py-8 text-center font-ui text-sm text-body">{c.movers.length ? `No ${dir === "up" ? "increases" : "decreases"} match.` : "No loan's ECL changed between these runs."}</td></tr>}
          </tbody>
        </table>
      </div>
    </Cell>
  );
}

function Segments({ c }: { c: CompareView }) {
  return (
    <Cell title="By segment" sub="ECL · Δ = B − A">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] font-mono text-[0.75rem] text-ink tabular-nums">
          <thead><tr>{["Segment", "A", "B", "Δ", "Δ%"].map((h, i) => <th key={h} scope="col" className={cn(TH, i && "text-right")}>{h}</th>)}</tr></thead>
          <tbody>
            {[...c.segments, { segment: "Total", a: c.opening, b: c.closing, delta: c.opening ? ((c.closing - c.opening) / c.opening) * 100 : null }].map((s) => {
              const dv = s.b - s.a;
              const strong = s.segment === "Total" && "font-medium";
              return (
                <tr key={s.segment}>
                  <th scope="row" className={cn(TD, "max-w-56 truncate text-left font-ui font-normal", strong)} title={s.segment}>{s.segment}</th>
                  <td className={cn(TD, "text-right", strong)}>{s.a ? fmtNum(s.a) : "-"}</td>
                  <td className={cn(TD, "text-right", strong)}>{s.b ? fmtNum(s.b) : "-"}</td>
                  <td className={cn(TD, "text-right", sign(dv), strong)}>{fmtSigned(dv)}</td>
                  <td className={cn(TD, "text-right", sign(dv), strong)}>{s.delta == null ? "new" : `${fmtSigned(s.delta)}%`}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Cell>
  );
}

function CompareError({ msg, retry, inline }: { msg: string; retry: () => void; inline?: boolean }) {
  const box = <Banner tone="danger" className="mt-5" action={<Button size="sm" onClick={retry}>Try again</Button>}>Couldn’t load the comparison. {msg}</Banner>;
  return inline ? box : <div className="mx-auto max-w-[1400px]"><EclHeader title="Compare runs" sub="See what moved between two runs, and why." actions={null} />{box}</div>;
}

/** Fewer than two runs with results: nothing to compare yet. */
export function CompareEmpty({ runs }: { runs: ModRun[] }) {
  const only = runs[0];
  return (
    <div className="mx-auto max-w-[1400px]">
      <EclHeader title="Compare runs" sub="See what moved between two runs, and why." actions={null} />
      <Cell className="mt-6">
        <EmptyState icon={FileText} title="You need two runs with results to compare" actions={<><Button variant="primary" href="/ecl/runs/new">New run</Button><Button href="/ecl/runs">View runs</Button></>}>
          {only ? `${only.ref}${only.sample ? " (sample)" : ""} is your only completed run.` : "No run has results yet."} Finish a run on your own data, then compare it here.
        </EmptyState>
      </Cell>
    </div>
  );
}
