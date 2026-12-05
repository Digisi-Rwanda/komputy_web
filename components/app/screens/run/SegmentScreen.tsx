"use client";
import { useState } from "react";
import Link from "next/link";
import { notFound, useRouter } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { Label } from "@/components/app/atoms/Misc";
import { Money } from "@/components/app/atoms/Numbers";
import { StatusChip } from "@/components/app/atoms/StatusChip";
import { Select, SearchInput } from "@/components/app/atoms/Field";
import { DensityToggle, Pagination, Segmented, type Density } from "@/components/app/molecules/Controls";
import { Heatmap } from "@/components/app/charts";
import { Cell, EclTabs, linkCls } from "@/components/app/screens/ecl/parts";
import { useRun } from "@/lib/hooks/ecl-runs";
import { useExplorer, useLoans, usePdHistory, usePdMatrix, useSegments, type PdHistoryRow } from "@/lib/hooks/ecl-results";
import { Crumbs, GRID, M, ResultsHeader, TD, TH, computedLine, fmt, gate, pct } from "./parts";
import { StageSplit } from "./blocks";
import { LoanTable } from "./LoanTable";

/** P25 segment drill-down (+ P44 transition matrix on mobile). `slug` comes from the server's segment name. */
export function SegmentScreen({ id, slug }: { id: string; slug: string }) {
  const router = useRouter();
  const run = useRun(id);
  const segs = useSegments(id);
  const s = segs.data?.find((x) => x.slug === slug.toLowerCase());
  const name = s?.segment;
  const [density, setDensity] = useState<Density>("comfortable");
  const ex = useExplorer(id, name);
  const loans = useLoans(id, { segment: name, sort: "ecl" }, !!name);
  const matrix = usePdMatrix(id, name);
  const hist = usePdHistory(id, name);
  const g = gate([run, segs]);
  if (g) return g;
  if (!s) notFound();
  const r = run.data!;
  const base = `/ecl/runs/${id}/results`;
  const all = segs.data!;
  const m = matrix.data;
  const pick = (slug: string) => router.push(`${base}/${slug}`);

  return (
    <div className="mx-auto max-w-[1400px]">
      <ResultsHeader runId={id} runRef={r.ref} runName={r.name} status={r.status} back={base} computed={computedLine(r)} right={<div className="max-md:hidden"><DensityToggle value={density} onChange={setDensity} /></div>} />
      <EclTabs active="/ecl/results" />

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Crumbs items={[["All segments", base], [s.segment]]} />
        {all.length <= 6 ? (
          <Segmented size="sm" label="Segment" value={s.slug} onChange={pick} items={all.map((x) => ({ value: x.slug, label: x.segment }))} className="max-w-full overflow-x-auto" />
        ) : (
          <Select aria-label="Segment" value={s.slug} onChange={(e) => pick(e.target.value)} className="h-8 w-auto max-w-64 text-[0.8rem]">
            {all.map((x) => <option key={x.slug} value={x.slug}>{x.segment}</option>)}
          </Select>
        )}
      </div>

      <div className={cn(GRID, "mt-3 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4")}>
        <Cell as="div" className="p-4">
          <Label>Segment ECL</Label>
          <p className="mt-1.5 font-display text-[clamp(1.4rem,2.4vw,1.9rem)] leading-tight tracking-[-0.03em] break-all text-ink"><Money value={s.ecl} currency={r.currency} /></p>
          <p className="mt-1 font-ui text-xs text-body tabular-nums">{pct(r.totalEcl ? s.ecl / r.totalEcl : 0, 1)} of run total</p>
          {s.deltaPts != null && <p className="mt-1 font-ui text-xs text-body tabular-nums"><span className={s.deltaPts >= 0 ? "text-s1-ink" : "text-bad"}>{s.deltaPts >= 0 ? "▲" : "▼"} {fmt(Math.abs(s.deltaPts), 1)}%</span> vs prior run</p>}
        </Cell>
        <Cell as="div" className="p-4">
          <Label>Coverage</Label>
          <p className="mt-1.5 font-display text-[1.9rem] leading-tight tracking-[-0.03em] text-ink tabular-nums">{pct(s.coverage)}</p>
          <p className="mt-1 font-ui text-xs text-body tabular-nums">ECL ÷ outstanding {fmt(s.outstanding)}</p>
        </Cell>
        <Cell as="div" className="p-4">
          <Label>Loans</Label>
          <p className="mt-1.5 font-display text-[1.9rem] leading-tight tracking-[-0.03em] text-ink tabular-nums">{s.loans.toLocaleString("en-US")}</p>
          <p className="mt-1 font-ui text-xs text-body tabular-nums">{(r.loans ?? 0).toLocaleString("en-US")} loans in the run</p>
        </Cell>
        <Cell as="div" className="p-4">
          <Label>Cure rate</Label>
          <p className="mt-1.5 font-display text-[1.9rem] leading-tight tracking-[-0.03em] text-ink tabular-nums">{m?.cureRate != null ? pct(m.cureRate, 1) : "-"}</p>
          <p className="mt-1 font-ui text-xs text-body">Stage 2 → Stage 1, next month{ex.data?.avgLgd != null ? ` · avg LGD ${pct(ex.data.avgLgd, 1)}` : ""}</p>
        </Cell>
      </div>

      <div className={cn(GRID, "mt-3 grid-cols-1 xl:grid-cols-[1.3fr_1fr]")}>
        <Cell title="PD transition matrix" sub={`${s.segment} · observed one-month transitions`} right={<Link href={`/ecl/runs/${id}/audit?tab=outputs`} className={linkCls}>PD workbook <ArrowUpRight className="size-3.5" /></Link>}>
          {m && m.cells.length ? (
            <div className="min-w-0 overflow-x-auto">
              <div className="min-w-[340px]">
                <Heatmap title={`${s.segment} PD transition matrix`} rows={m.rows} cols={m.cols} cells={m.cells.map((row) => row.map((p) => ({ p })))} />
              </div>
            </div>
          ) : <p className="font-ui text-sm text-body">{matrix.isPending ? "Loading the matrix…" : matrix.isError ? "The matrix didn't load." : `No transition matrix was kept for ${s.segment}.`}</p>}
        </Cell>
        <Cell title="Stage distribution" sub="Share of segment ECL">
          {ex.data ? <>
            <StageSplit stages={ex.data.stages} total={ex.data.ecl} currency={r.currency} />
            <p className="mt-3 font-mono text-[0.64rem] tracking-[0.05em] text-body uppercase tabular-nums">{ex.data.stages.map((x) => `S${x.stage} ${M(x.outstanding)}`).join(" · ")}</p>
          </> : <p className="font-ui text-sm text-body">{ex.isError ? "The stage split didn't load." : "Loading…"}</p>}
        </Cell>
      </div>

      <PdHistory rows={hist.data?.rows ?? []} available={hist.data?.available ?? true} loading={hist.isPending} segment={s.segment} base={base} total={hist.data?.total ?? 0} more={hist.hasNextPage ? () => hist.fetchNextPage() : undefined} loadingMore={hist.isFetchingNextPage} />

      <Cell title={`Loans · ${s.segment}`} sub="Sorted by ECL, highest first" right={<p className="font-mono text-[0.66rem] tracking-[0.05em] text-body uppercase tabular-nums">{s.loans.toLocaleString("en-US")} loans · total {fmt(s.ecl)}</p>} className="mt-3">
        <LoanTable loans={loans.data?.rows ?? []} total={loans.data?.total} base={base} caption={`Loans in ${s.segment}, sorted by ECL`} compact={density === "compact"} loading={loans.isPending}
          more={{ has: !!loans.hasNextPage, busy: loans.isFetchingNextPage, load: () => void loans.fetchNextPage() }} />
        <p className="mt-3 font-mono text-[0.66rem] tracking-[0.05em] text-body uppercase">Click a loan to see how its ECL is built</p>
      </Cell>

      <Link href={base} className={cn(linkCls, "mt-5")}><ArrowLeft className="size-3.5" /> All segments</Link>
    </div>
  );
}

const STAGE_CHIP: Record<string, "stage1" | "stage2" | "stage3" | "offbooks"> = { "1": "stage1", "2": "stage2", "3": "stage3", off: "offbooks", offbooks: "offbooks" };
const chip = (v: string) => STAGE_CHIP[v.toLowerCase().replace(/^stage\s*/, "").replace(/^s(\d)$/, "$1")] ?? "offbooks";

/** P25 loan-level PD history (NEW N4). Until the endpoint exists the panel says so instead of showing fixture rows. */
function PdHistory({ rows, available, loading, segment, base, total, more, loadingMore }: { rows: PdHistoryRow[]; available: boolean; loading: boolean; segment: string; base: string; total: number; more?: () => void; loadingMore: boolean }) {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const f = rows.filter((r) => r.id.toLowerCase().includes(q.trim().toLowerCase()));
  const PAGE = 10;
  const p = Math.min(page, Math.max(1, Math.ceil(f.length / PAGE)));
  return (
    <Cell title="Loan-level PD history" sub={`How ${segment} loans moved between stages, month to month`} className="mt-3"
      right={rows.length > 0 && <SearchInput kbd="" className="w-48" placeholder="Search loan ID…" value={q} onChange={(e) => (setQ(e.target.value), setPage(1))} />}>
      {rows.length ? (
        <>
          <div className="-mx-5 overflow-x-auto">
            <table className="w-full min-w-[640px] font-mono text-[0.8rem] text-ink tabular-nums">
              <caption className="sr-only">{segment} PD history by loan</caption>
              <thead><tr className="border-y border-line bg-fill">{["Loan ID", "Reporting month", "Staging", "", "Next month", "Flag"].map((h, k) => <th key={k} scope="col" className={cn(TH, k === 0 && "pl-5", k === 5 && "pr-5 text-right")}>{h || <span className="sr-only">moves to</span>}</th>)}</tr></thead>
              <tbody>
                {f.slice((p - 1) * PAGE, p * PAGE).map((r, i) => (
                  <tr key={r.id + r.month + i} className="border-b border-line">
                    <th scope="row" className={cn(TD, "max-w-52 truncate pl-5 text-left font-normal")}><Link href={`${base}/loans/${encodeURIComponent(r.id)}`} title={r.id} className="text-blue hover:underline">{r.id}</Link></th>
                    <td className={TD}>{r.month}</td>
                    <td className={TD}><StatusChip status={chip(r.from)} /></td>
                    <td aria-hidden className={cn(TD, "text-subtle")}>→</td>
                    <td className={TD}><StatusChip status={chip(r.to)} /></td>
                    <td className={cn(TD, "pr-5 text-right")}>{r.flag ? <StatusChip status="review">{r.flag}</StatusChip> : r.final ? <span className="text-subtle">last month</span> : <span className="text-subtle">-</span>}</td>
                  </tr>
                ))}
                {!f.length && <tr><td colSpan={6} className="px-5 py-6 text-center font-ui text-sm text-body">No loan matches “{q}”.</td></tr>}
              </tbody>
            </table>
          </div>
          {f.length > PAGE && <Pagination className="mt-3" page={p} pageSize={PAGE} total={f.length} onChange={setPage} />}
          {more && <p className="mt-3 font-ui text-sm text-body">Showing {rows.length.toLocaleString("en-US")} of {total.toLocaleString("en-US")} rows · <button type="button" className="text-blue underline disabled:opacity-50" disabled={loadingMore} onClick={more}>{loadingMore ? "Loading…" : "Load more"}</button></p>}
        </>
      ) : (
        <p className="font-ui text-sm text-body">
          {loading ? "Loading…" : !available ? `No loan-level PD rows were kept for ${segment} in this run. The matrix above uses every row in the PD files.` : `No ${segment} loans were flagged for review in this run.`}
        </p>
      )}
    </Cell>
  );
}
