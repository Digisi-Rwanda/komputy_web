"use client";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, ChevronDown, Download, FileSpreadsheet, FileText } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/app/atoms/Button";
import { SearchInput, Select } from "@/components/app/atoms/Field";
import { Label } from "@/components/app/atoms/Misc";
import { Money } from "@/components/app/atoms/Numbers";
import { DensityToggle, FacetMenu, type Density } from "@/components/app/molecules/Controls";
import { Menu } from "@/components/app/molecules/Overlays";
import { toast } from "@/components/app/molecules/Toast";
import { Cell, EclTabs, linkCls } from "@/components/app/screens/ecl/parts";
import { useRun, useBundle } from "@/lib/hooks/ecl-runs";
import { useExplorer, useLatestComputed, useLoans, useSegments } from "@/lib/hooks/ecl-results";
import { api } from "@/lib/api/client";
import { toLoan, type LoanPageDto, type LoanV } from "@/lib/app/adapters/run";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GRID, M, ResultsHeader, RunSkeleton, computedLine, downloadCsv, downloadOutput, fmt, gate, pct, toastError, useUrlParams, useUrlSearch } from "./parts";
import { SegmentTable, ShareBars, StageSplit } from "./blocks";
import { LoanTable } from "./LoanTable";

const MIN = [0, 10000, 50000, 100000, 1000000];

/** P24 results overview. Filters (q, stage, minEcl, segment) live in the URL and run server side; totals come from the server. */
export function ResultsScreen({ id }: { id: string }) {
  const run = useRun(id);
  const segs = useSegments(id);
  const [sp, set] = useUrlParams();
  const [q, setQ, qUrl] = useUrlSearch();
  const stage = sp.get("stage") ?? "";
  const min = sp.get("minEcl") ?? "";
  const seg = sp.get("segment") ?? "";
  const [density, setDensity] = useState<Density>("comfortable");
  const filter = { q: qUrl || undefined, stage: stage || undefined, minEcl: min || undefined, segment: seg || undefined, sort: "ecl" as const };
  const loans = useLoans(id, filter);
  const ex = useExplorer(id, seg || undefined);
  const bundle = useBundle();
  const g = gate([run, segs]);
  if (g) return g;
  const r = run.data!;
  const base = `/ecl/runs/${id}/results`;
  const segRows = segs.data!.filter((x) => !seg || x.segment === seg);
  const scope = seg ? segRows[0] : null;
  const t = scope ? { ecl: scope.ecl, outstanding: scope.outstanding, loans: scope.loans, coverage: scope.coverage } : { ecl: r.totalEcl ?? 0, outstanding: r.exposure ?? 0, loans: r.loans ?? 0, coverage: r.coverage ?? 0 };
  const isFiltered = !!(qUrl || stage || min || seg);
  const rows = loans.data?.rows ?? [];
  const exportView = async () => {
    // Pages the cursor so the CSV holds every matching loan, not only the rows on screen.
    try {
      const all: LoanV[] = [];
      let cursor: string | undefined;
      do {
        const p = await api.get<LoanPageDto>(`/api/ecl/runs/${id}/loans?${new URLSearchParams(Object.entries({ ...filter, limit: "500", ...(cursor && { cursor }) }).filter(([, v]) => v) as [string, string][])}`);
        all.push(...p.rows.map(toLoan));
        cursor = p.next ?? undefined;
      } while (cursor);
      downloadCsv(`${r.ref}-results.csv`, ["Loan", "Customer", "Segment", "Stage", "Outstanding", "EAD", "PD", "LGD", "ECL", "Capped"], all.map((l) => [l.id, l.customer, l.segment, l.stage, l.outstanding.toFixed(2), l.ead.toFixed(2), l.pd, l.lgd, l.ecl.toFixed(2), l.capped ? "yes" : ""]));
    } catch (e) { toastError(e); }
  };
  const clear = () => (setQ(""), set({ q: null, stage: null, minEcl: null, segment: null }));
  const capped = rows.filter((l) => l.capped).length;

  if (r.totalEcl == null) {
    return (
      <div className="mx-auto max-w-[1400px]">
        <ResultsHeader runId={id} runRef={r.ref} runName={r.name} status={r.status} back={`/ecl/runs/${id}`} computed={computedLine(r)} />
        <EclTabs active="/ecl/results" />
        <Cell className="mt-4" title="No results yet"><p className="font-ui text-sm text-body">{r.ref} has not computed. Results appear here once the engine finishes.</p></Cell>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px]">
      <ResultsHeader
        runId={id} runRef={r.ref} runName={r.name} status={r.status}
        back={`/ecl/runs/${id}`}
        computed={computedLine(r)}
        right={
          <>
            <div className="max-md:hidden"><DensityToggle value={density} onChange={setDensity} /></div>
            <Menu
              trigger={<Button loading={bundle.isPending}>Export <ChevronDown strokeWidth={1.5} className="size-3.5" /></Button>}
              items={[
                { label: "Current view · .csv", icon: Download, onSelect: () => void exportView() },
                { label: "PD term structure · .xlsx", icon: FileSpreadsheet, onSelect: () => downloadOutput(id, "PD_CALCS") },
                { label: "Full results workbook · .xlsx", icon: FileSpreadsheet, onSelect: () => downloadOutput(id, "LOAN_DETAIL") },
                { label: "PD / LGD / EAD workbooks · .zip", icon: FileSpreadsheet, onSelect: () => (toast("Preparing the workbooks bundle…"), bundle.mutate({ runId: id }, { onSuccess: (ok) => toast(ok ? "Bundle downloaded" : "Still building. It will appear in Reports."), onError: toastError })) },
                { label: "Board pack · .pdf (requires sign-off)", icon: FileText, disabled: r.status !== "signed_off", onSelect: () => (location.href = `/ecl/reports?run=${id}`) },
              ]}
            />
          </>
        }
      />
      <EclTabs active="/ecl/results" />

      <div role="search" className="mt-4 flex flex-wrap items-center gap-2">
        <SearchInput className="w-full sm:w-64" placeholder="Search loan or customer…" value={q} onChange={(e) => setQ(e.target.value)} />
        <FacetMenu label="Stage" selected={stage ? [stage as "1"] : []} onChange={(v) => set({ stage: v.at(-1) ?? null })}
          options={(["1", "2", "3"] as const).map((s) => ({ value: s, label: `Stage ${s}`, count: r.stages[+s - 1]?.loans ?? 0 }))} />
        <Select aria-label="Minimum ECL" value={min} onChange={(e) => set({ minEcl: e.target.value || null })} className="h-8 w-auto text-[0.8rem]">
          {MIN.map((m) => <option key={m} value={m ? String(m) : ""}>{m ? `Min ECL ${fmt(m, 0)}` : "Min ECL: any"}</option>)}
        </Select>
        <Select aria-label="Segment" value={seg} onChange={(e) => set({ segment: e.target.value || null })} className="h-8 w-auto max-w-56 text-[0.8rem]">
          <option value="">Segment: all</option>
          {segs.data!.map((s) => <option key={s.segment} value={s.segment}>{s.segment}</option>)}
        </Select>
        {isFiltered ? <button type="button" onClick={clear} className={linkCls}>Clear</button> : null}
        <p aria-live="polite" className="ml-auto font-mono text-[0.66rem] tracking-[0.05em] text-body uppercase tabular-nums">
          {(loans.data?.total ?? 0).toLocaleString("en-US")} loans match · {r.currency} {M(t.ecl)} {seg ? `in ${seg}` : "run total"}
        </p>
      </div>

      <div className={cn(GRID, "mt-3 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4")}>
        <Cell as="div" className="p-4">
          <Label>{seg ? `${seg} ECL` : "Total ECL"}</Label>
          <p className="mt-1.5 font-display text-[clamp(1.4rem,2.4vw,1.9rem)] leading-tight tracking-[-0.03em] break-all text-ink"><Money value={t.ecl} currency={r.currency} /></p>
          <p className="mt-1 font-ui text-xs text-body">{r.ref} · {r.status === "signed_off" ? "signed off" : "not yet signed off"}</p>
          <p className="mt-1 font-ui text-xs text-body tabular-nums">
            {seg ? `${pct(r.totalEcl ? t.ecl / r.totalEcl : 0, 1)} of the run total` : r.deltaPct == null ? "No prior run to compare" : `${r.deltaPct >= 0 ? "▲" : "▼"} ${fmt(Math.abs(r.deltaPct), 1)}% vs prior run`}
          </p>
        </Cell>
        <Cell as="div" className="p-4">
          <Label>Coverage</Label>
          <p className="mt-1.5 font-display text-[1.9rem] leading-tight tracking-[-0.03em] text-ink tabular-nums">{pct(t.coverage)}</p>
          <p className="mt-1 font-ui text-xs text-body">ECL ÷ outstanding</p>
        </Cell>
        <Cell as="div" className="p-4">
          <Label>Outstanding</Label>
          <p className="mt-1.5 font-display text-[clamp(1.4rem,2.4vw,1.9rem)] leading-tight tracking-[-0.03em] break-all text-ink"><Money value={t.outstanding} currency={r.currency} /></p>
          <p className="mt-1 font-ui text-xs text-body tabular-nums">{t.loans.toLocaleString("en-US")} loans</p>
        </Cell>
        <Cell as="div" className="p-4">
          <Label>Loans</Label>
          <p className="mt-1.5 font-display text-[1.9rem] leading-tight tracking-[-0.03em] text-ink tabular-nums">{t.loans.toLocaleString("en-US")}</p>
          <p className="mt-1 font-ui text-xs text-body tabular-nums">{r.exceptions.toLocaleString("en-US")} exceptions{capped ? ` · ${capped} capped on screen` : ""}</p>
          <Link href={`/ecl/runs/${id}/exceptions`} className={cn(linkCls, "mt-1")}>View exceptions <ArrowRight className="size-3.5" /></Link>
        </Cell>
      </div>

      {!isFiltered || seg ? (
        <>
          <div className={cn(GRID, "mt-3 grid-cols-1 xl:grid-cols-2")}>
            <Cell title="ECL by segment" sub={`${r.currency} · share of total`}><ShareBars rows={segRows.map((s) => ({ label: s.segment, value: s.ecl }))} total={seg ? t.ecl : r.totalEcl ?? 0} /></Cell>
            <Cell title="Stage split" sub="Share of total ECL">{ex.data ? <StageSplit stages={ex.data.stages} total={ex.data.ecl} currency={r.currency} /> : <p className="font-ui text-sm text-body">{ex.isError ? "The stage split didn't load." : "Loading…"}</p>}</Cell>
          </div>
          <Cell className={cn("mt-3", density === "compact" && "[&_td]:py-1.5 [&_th]:py-1.5")}>
            <SegmentTable rows={segRows} total={t} base={base} delta caption="ECL by segment; select a segment to see its loans" />
            <p className="mt-3 flex items-center gap-1.5 font-mono text-[0.66rem] tracking-[0.05em] text-body uppercase">
              Click a segment to drill down to loans{r.reconciliation.total > 0 && <> · totals reconcile {r.reconciliation.passed} / {r.reconciliation.total} <Check aria-hidden className="size-3.5 text-s1" /></>}
            </p>
          </Cell>
        </>
      ) : null}

      <Cell title={isFiltered ? "Loans matching these filters" : "Loans · highest ECL first"} className="mt-3">
        <LoanTable loans={rows} total={loans.data?.total} base={base} showSegment caption="Loans, highest ECL first" compact={density === "compact"} loading={loans.isPending}
          more={{ has: !!loans.hasNextPage, busy: loans.isFetchingNextPage, load: () => void loans.fetchNextPage() }} />
      </Cell>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <Link href="/ecl/runs" className={linkCls}><ArrowLeft className="size-3.5" /> Back to runs</Link>
        <Link href={`/ecl/runs/${id}`} className={linkCls}>Run summary &amp; sign-off <ArrowRight className="size-3.5" /></Link>
      </div>
    </div>
  );
}

/** /ecl/results: open the latest computed run's explorer, or say there is none yet. */
export function LatestResults() {
  const latest = useLatestComputed();
  const router = useRouter();
  useEffect(() => { if (latest.data) router.replace(`/ecl/runs/${latest.data}/results`); }, [latest.data, router]);
  if (latest.data === null) {
    return (
      <div className="mx-auto max-w-[1400px]">
        <Cell title="Results"><p className="font-ui text-sm text-body">No run has computed yet. <Link href="/ecl/runs/new" className="text-blue underline">Start a run</Link> to see results here.</p></Cell>
      </div>
    );
  }
  if (latest.isError) return <Cell title="Results"><p className="font-ui text-sm text-body">Results didn&apos;t load. {latest.error.message}</p></Cell>;
  return <RunSkeleton />;
}
