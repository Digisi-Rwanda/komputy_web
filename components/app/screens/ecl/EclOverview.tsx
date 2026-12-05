"use client";
import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckSquare,
  Download,
  PieChart,
  Plus,
  SquareCheck,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Segmented } from "@/components/app/molecules/Controls";
import { Button } from "@/components/app/atoms/Button";
import { Delta, MonoId, Money } from "@/components/app/atoms/Numbers";
import { ProgressBar } from "@/components/app/atoms/Misc";
import { EmptyState } from "@/components/app/molecules/Cards";
import { toast } from "@/components/app/molecules/Toast";
import { LineChart, StackedBars, Waterfall, fmtCompact } from "@/components/app/charts";
import { STATUS } from "@/components/app/atoms/StatusChip";
import { dateTime, type DashboardV } from "@/lib/app/adapters/ecl";
import { useBundle, useDashboard, useQuota, useRunList, useTrend } from "@/lib/hooks/ecl-runs";
import { SampleRunBanner } from "@/components/app/screens/get-started/SampleBanner";
import { RunSkeleton } from "@/components/app/screens/run/parts";
import { Cell, EclHeader, EclTabs, linkCls } from "./parts";
import { EclEmpty } from "./EclEmpty";

type D = DashboardV;
const fmt = (n: number, d = 2) =>
  n.toLocaleString("en-US", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  });
const SQ = { 1: "bg-s1", 2: "bg-s2", 3: "bg-s3" } as const;
const STATUS_TEXT: Record<string, string> = {
  signed_off: "text-s1-ink",
  needs_review: "text-s2-ink",
  returned: "text-s2-ink",
  failed: "text-bad",
  draft: "text-subtle",
};
const INSIGHT_ICON = {
  trend: TrendingUp,
  pie: PieChart,
  check: CheckSquare,
} as const;
// Shared hairlines: each child overlaps its neighbour's border by 1px.
const GRID = "grid [&>*]:-mr-px [&>*]:-mb-px";

/** /ecl: GET /api/ecl/dashboard; no computed run yet → the empty state with the setup checklist. */
export function EclHome() {
  const q = useDashboard();
  if (q.isPending) return <RunSkeleton />;
  if (q.isError)
    return (
      <EmptyState icon={AlertTriangle} title="The ECL overview didn't load" className="mx-auto mt-10 max-w-lg border border-line bg-white" actions={<Button variant="primary" onClick={() => q.refetch()}>Try again</Button>}>
        {q.error.message}
      </EmptyState>
    );
  return q.data ? <><SampleRunBanner runId={q.data.latest.id} /><EclOverview d={q.data} /></> : <EclEmpty />;
}

export function EclOverview({ d }: { d: D }) {
  const l = d.latest;
  const id = l.id;
  const cur = l.currency;
  const recent = useRunList({ limit: 5 });
  const quota = useQuota();
  const bundle = useBundle();
  const total = l.totalEcl ?? 0;
  const exposure = l.exposure ?? 0;
  const coverage = (l.coverage ?? 0) * 100;
  const priorCov = d.prior?.coverage != null ? d.prior.coverage * 100 : null;
  const [months, setMonths] = useState(12);
  const trendQ = useTrend(months);
  const trend = trendQ.data ?? d.trend;
  const range = <Segmented size="sm" label="Trend range" value={String(months)} onChange={(v: string) => setMonths(Number(v))} items={[6, 12, 24].map((m) => ({ value: String(m), label: `${m}M` }))} />;
  const priorStage = (s: number) => d.prior?.stages.find((x) => x.stage === s)?.ecl;
  const attention = [
    d.counts.needsReview && { tone: "warn", text: `${d.counts.needsReview} run${d.counts.needsReview === 1 ? "" : "s"} awaiting review`, action: "Review", href: "/ecl/runs?status=needs-review" },
    d.counts.failed && { tone: "bad", text: `${d.counts.failed} run${d.counts.failed === 1 ? "" : "s"} failed`, action: "Open", href: "/ecl/runs?status=failed" },
    d.counts.inProgress && { tone: "warn", text: `${d.counts.inProgress} run${d.counts.inProgress === 1 ? "" : "s"} in progress`, action: "Open", href: "/ecl/runs" },
  ].filter(Boolean) as { tone: string; text: string; action: string; href: string }[];
  const downloadBundle = () => {
    toast("Preparing the latest bundle…");
    bundle.mutate({ runId: id }, { onSuccess: (ok) => toast(ok ? "Bundle downloaded" : "Still building. It will appear in Reports."), onError: (e) => toast(e.message) });
  };
  return (
    <div className="mx-auto max-w-[1400px]">
      <EclHeader
        title="Expected Credit Loss"
        sub={
          <>
            Latest: <span className="break-words">{l.name}</span> · reporting date {l.reportingDate} ·{" "}
            {l.signedOffAt ? <>signed off {dateTime(l.signedOffAt)}{l.reviewer ? ` by ${l.reviewer.name}` : ""}</> : (STATUS[l.status]?.[0] ?? l.status).toLowerCase()}
          </>
        }
        actions={
          <>
            <Button onClick={downloadBundle} loading={bundle.isPending}>
              Latest bundle <Download strokeWidth={1.5} className="size-3.5" />
            </Button>
            <Button variant="primary" href="/ecl/runs/new">
              New run <Plus strokeWidth={1.5} className="size-3.5" />
            </Button>
          </>
        }
      />
      <EclTabs
        active="/ecl"
        boxed
        right={
          <p className="mb-2 flex items-center gap-2 font-mono text-[0.68rem] tracking-[0.05em] text-ink uppercase">
            <span aria-hidden className="size-2 bg-s1" />
            Last update: {l.updated}
          </p>
        }
      />

      <div className={cn(GRID, "mt-3 grid-cols-1 lg:grid-cols-[1fr_300px]")}>
        <Cell>
          <p className="flex items-center gap-2 font-mono text-[0.75rem] tracking-[0.05em] text-ink uppercase">
            <span aria-hidden className="size-2 bg-blue" />
            Total ECL · {l.ref}
          </p>
          <p className="mt-2 font-display text-[clamp(1.8rem,3.6vw,3.5rem)] leading-none font-light tracking-[-0.03em] break-all text-ink">
            <Money value={total} currency={cur} className="[&>span]:text-[0.6em]" />
          </p>
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-ui text-sm text-body">
            {l.deltaPct == null ? <span>No prior run to compare</span> : <Delta value={l.deltaPct} suffix={d.prior ? `vs ${d.prior.ref}` : "vs previous run"} invert />}
            <span aria-hidden className="h-3.5 w-px bg-line-2" />
            <span className="tabular-nums">Coverage {fmt(coverage)}%</span>
            <span aria-hidden className="h-3.5 w-px bg-line-2" />
            <span className="tabular-nums">
              Exposure {cur} {fmtCompact(exposure)}
            </span>
          </p>
        </Cell>
        <Cell className="bg-[radial-gradient(var(--color-line-2)_1px,transparent_1.2px)] [background-size:8px_8px]">
          <dl className="grid gap-1.5 bg-white/85 font-mono text-[0.75rem] tracking-[0.04em] text-ink uppercase tabular-nums">
            <dt className="sr-only">Run</dt>
            <dd>
              <Link href={`/ecl/runs/${id}`} className="hover:text-blue"><MonoId>{l.ref}</MonoId></Link>
            </dd>
            <dt className="sr-only">Engine</dt>
            <dd>Engine {l.engine}</dd>
            <dt className="sr-only">Loans</dt>
            <dd>{(l.loans ?? 0).toLocaleString("en-US")} loans</dd>
            <dt className="sr-only">Segments</dt>
            <dd>{d.segments.length} segments</dd>
            <dt className="sr-only">Reconciliation</dt>
            <dd className="flex items-center gap-1.5">
              {l.reconciliation.total ? <>Reconciliation {l.reconciliation.passed}/{l.reconciliation.total}{" "}
                {l.reconciliation.passed === l.reconciliation.total && <Check aria-label="passed" className="size-3.5 text-s1" />}</> : "No reconciliation recorded"}
            </dd>
          </dl>
        </Cell>
      </div>

      <div className={cn(GRID, "mt-3 grid-cols-2 xl:grid-cols-4")}>
        {l.stages.map((k) => {
          const prev = priorStage(k.stage);
          return (
            <Cell key={k.stage} as="div" className="p-4">
              <p className="flex items-center gap-2 font-ui text-sm text-ink">
                <span aria-hidden className={cn("size-2.5", SQ[k.stage])} />
                Stage {k.stage} · {k.label}
              </p>
              <p className="mt-1.5 font-display text-[clamp(1.2rem,2vw,1.75rem)] leading-tight tracking-[-0.02em] break-all text-ink tabular-nums">
                {fmt(k.ecl)}
              </p>
              <p className="mt-1 font-mono text-[0.64rem] text-body uppercase tabular-nums">
                {fmt(k.share * 100, 1)}% of exposure · coverage {fmt(k.coverage * 100)}%
              </p>
              {prev ? <Delta value={((k.ecl - prev) / prev) * 100} suffix={`vs ${d.prior!.ref}`} invert className="mt-1 font-mono text-[0.72rem]" /> : null}
            </Cell>
          );
        })}
        <Cell as="div" className="p-4">
          <p className="flex items-center gap-2 font-ui text-sm text-ink">
            <SquareCheck aria-hidden strokeWidth={1.5} className="size-4 text-blue" />
            Reconciliation
          </p>
          <p className="mt-1.5 font-display text-[1.75rem] leading-tight tracking-[-0.02em] text-ink tabular-nums">
            {l.reconciliation.total ? `${l.reconciliation.passed} / ${l.reconciliation.total} passed` : "-"}
          </p>
          <p className="mt-1 font-mono text-[0.68rem] tracking-[0.04em] text-body uppercase">
            {l.reconciliation.total - l.reconciliation.passed} breaks · {l.exceptions.toLocaleString("en-US")} exceptions
          </p>
          <Link href={`/ecl/runs/${id}/audit?tab=reconciliation`} className={cn(linkCls, "mt-1")}>
            View checks <ArrowRight className="size-3.5" />
          </Link>
        </Cell>
      </div>

      <div className={cn(GRID, "mt-3 grid-cols-1 xl:grid-cols-[1.75fr_1fr]")}>
        <Cell title={`Total ECL by stage, last ${trend.length || ""} runs`} sub={`${cur} M · last ${months} months`} right={range}>
          {trend.length ? (
            <>
              {/* headroom: the selected run's tooltip shows by default above its bar */}
              <div className="pt-28">
                <StackedBars
                  title={`Total ECL by stage, last ${trend.length} runs (${cur} M)`}
                  data={trend.map((h) => ({ label: h.month, s1: h.s1 / 1e6, s2: h.s2 / 1e6, s3: h.s3 / 1e6 }))}
                  selected={trend.length - 1}
                  height={210}
                  format={(v) => `${fmt(v)}M`}
                />
              </div>
              <div className="mt-2 flex justify-center gap-5 font-ui text-xs text-body">
                {[1, 2, 3].map((s) => (
                  <span key={s} className="inline-flex items-center gap-1.5">
                    <span aria-hidden className={cn("size-2.5", SQ[s as 1])} />
                    Stage {s}
                  </span>
                ))}
              </div>
            </>
          ) : <p className="font-ui text-sm text-body">The trend fills in as runs are signed off.</p>}
        </Cell>
        <Cell title="Coverage ratio" sub="ECL ÷ exposure">
          <div className="mb-2 flex items-center gap-3">
            <span className="font-display text-[1.75rem] leading-none tracking-[-0.02em] text-ink tabular-nums">
              {fmt(coverage)}%
            </span>
            {priorCov != null && Math.abs(coverage - priorCov) < 0.005 && <span className="font-mono text-[0.68rem] text-body uppercase">flat vs {d.prior!.ref}</span>}
            {priorCov != null && Math.abs(coverage - priorCov) >= 0.005 && (
              <span className={cn("inline-flex h-6 items-center gap-1 border px-2 font-mono text-[0.68rem] tabular-nums", coverage >= priorCov ? "border-s1/30 bg-s1-wash text-s1-ink" : "border-s3/30 bg-s3-wash text-s3-ink")}>
                <span aria-label={coverage >= priorCov ? "up" : "down"}>{coverage >= priorCov ? "▲" : "▼"}</span>
                {fmt(Math.abs(coverage - priorCov))} pts vs {d.prior!.ref}
              </span>
            )}
          </div>
          {trend.length > 1 ? (
            <LineChart
              title="Total ECL by run month"
              data={trend.map((t) => ({ label: t.month, value: t.total }))}
              highlight={trend.length - 1}
              height={170}
              format={(v) => fmtCompact(v)}
            />
          ) : <p className="font-ui text-sm text-body">A trend line appears after two computed runs.</p>}
          <dl className="mt-auto grid grid-cols-3 border-t border-line pt-3 text-center">
            {[
              ["Exposure", fmtCompact(exposure)],
              ["Loans", (l.loans ?? 0).toLocaleString("en-US")],
              ["Runs in trend", String(trend.length)],
            ].map(([k, v]) => (
              <div key={k} className="flex flex-col-reverse border-l border-line first:border-l-0">
                <dt className="font-ui text-[0.7rem] text-subtle">{k}</dt>
                <dd className="font-mono text-[0.8rem] text-ink tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        </Cell>
      </div>

      <div className={cn(GRID, "mt-3 grid-cols-1 xl:grid-cols-[1.75fr_1fr]")}>
        <Cell title="ECL movement" sub={`${d.prior ? `${d.prior.ref} → ` : ""}${l.ref} · ${cur} M`}>
          {d.movement.length ? (
            <Waterfall title={`ECL movement to ${l.ref}, ${cur} M`} data={d.movement.map((m) => ({ ...m, value: m.value / 1e6 }))} height={210} format={(v) => fmt(v)} />
          ) : <p className="font-ui text-sm text-body">Movement needs a prior computed run to compare with.</p>}
        </Cell>
        <Cell title="What this run says" className="border-line-blue bg-wash">
          <ol className="grid gap-3">
            {d.insights.map((it, i) => {
              const I = INSIGHT_ICON[it.icon];
              return (
                <li key={i} className="flex items-start gap-3 font-ui text-[0.82rem] text-ink">
                  <span className="w-3 pt-1 font-mono text-[0.72rem] text-body">{i + 1}</span>
                  <span aria-hidden className="grid size-7 shrink-0 place-items-center border border-line-blue bg-white text-blue">
                    <I strokeWidth={1.5} className="size-4" />
                  </span>
                  <span className="pt-1">{it.text}</span>
                </li>
              );
            })}
          </ol>
          <div className="mt-auto flex flex-wrap gap-6 pt-4">
            <Link href={`/ecl/runs/${id}`} className={linkCls}>
              Open {l.ref} <ArrowRight className="size-3.5" />
            </Link>
            {d.prior && (
              <Link href={`/ecl/compare?a=${d.prior.id}&b=${id}`} className={linkCls}>
                Compare with {d.prior.ref}
              </Link>
            )}
          </div>
        </Cell>
      </div>

      <div className={cn(GRID, "mt-3 grid-cols-1 xl:grid-cols-[2.2fr_1fr]")}>
        <Cell
          title="Recent runs"
          right={
            <Link href="/ecl/runs" className={linkCls}>
              View all runs <ArrowRight className="size-3.5" />
            </Link>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] whitespace-nowrap font-mono text-[0.72rem] text-ink tabular-nums">
              <thead className="text-left text-[0.66rem] tracking-[0.05em] text-body uppercase">
                <tr className="border-b border-line">
                  {["Run", "Name", "Reporting date", "Status", "Loans", "Total ECL", "Updated"].map((h) => (
                    <th key={h} scope="col" className={cn("py-2 pr-3 font-medium", (h === "Loans" || h === "Total ECL") && "text-right")}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(recent.data?.runs ?? []).map((r) => (
                  <tr key={r.id} className="border-b border-line last:border-b-0 hover:bg-fill">
                    <th scope="row" className="py-2 pr-3 text-left font-medium">
                      <Link href={`/ecl/runs/${r.id}`} className="hover:text-blue">
                        {r.ref}
                      </Link>
                    </th>
                    <td className="max-w-44 truncate py-2 pr-3 font-ui text-[0.8rem]" title={r.name}>{r.name}</td>
                    <td className="py-2 pr-3">{r.reportingDate || "-"}</td>
                    <td className={cn("py-2 pr-3 tracking-[0.04em] uppercase", STATUS_TEXT[r.status])}>
                      {STATUS[r.status]?.[0] ?? r.status}
                    </td>
                    <td className="py-2 pr-3 text-right text-body">{r.loans?.toLocaleString("en-US") ?? "-"}</td>
                    <td className="py-2 pr-3 text-right">
                      {r.totalEcl == null ? <span className="font-ui text-body">Not computed</span> : fmt(r.totalEcl)}
                    </td>
                    <td className="whitespace-nowrap py-2 pl-3">{r.updated}</td>
                  </tr>
                ))}
                {recent.isPending && <tr><td colSpan={7} className="py-4 text-center font-ui text-sm text-body">Loading…</td></tr>}
              </tbody>
            </table>
          </div>
        </Cell>
        <Cell title="Needs attention">
          {attention.length ? (
            <ul>
              {attention.map((a) => (
                <li key={a.text} className="flex items-center gap-3 border-b border-line py-2 font-ui text-sm text-ink last:border-b-0">
                  {a.tone === "warn" ? (
                    <AlertTriangle aria-label="Warning" strokeWidth={1.5} className="size-4 shrink-0 text-s2" />
                  ) : (
                    <XCircle aria-label="Problem" strokeWidth={1.5} className="size-4 shrink-0 text-bad" />
                  )}
                  <span className="flex-1">{a.text}</span>
                  <Button size="sm" href={a.href}>
                    {a.action}
                  </Button>
                </li>
              ))}
            </ul>
          ) : <p className="font-ui text-sm text-body">Nothing needs you right now.</p>}
          {quota.data && (
            <div className="mt-auto pt-4">
              <p className="mb-2 font-ui text-sm text-ink tabular-nums">
                {quota.data.limit == null ? `${quota.data.used} runs this month · no limit` : `Quota: ${quota.data.used} of ${quota.data.limit} runs used this month`}
              </p>
              {quota.data.limit != null && <ProgressBar value={Math.min(100, (quota.data.used / Math.max(1, quota.data.limit)) * 100)} label="Runs used this month" className="h-1.5" />}
            </div>
          )}
        </Cell>
      </div>
    </div>
  );
}
