"use client";

import Link from "next/link";
import { Calculator, Download, Plus } from "lucide-react";
import { Bars } from "@/components/charts/bars";
import { TimeSeriesChart } from "@/components/charts/time-series-chart";
import { XAxis } from "@/components/charts/x-axis";
import { YAxis } from "@/components/charts/y-axis";
import { EmptyState } from "@/components/composed/empty-state";
import { LinkButton } from "@/components/komputy/ecl/link-button";
import { RunStatusBadge } from "@/components/komputy/ecl/run-status";
import { QueryState } from "@/components/komputy/ecl-run/ui";
import { SERVICE_PAGES, type LiveServicePage } from "@/data/services";
import { useDashboard } from "@/lib/ecl/results";
import { useRunList } from "@/lib/ecl/runs";
import { compact, date, fromDecimal, moneyFromDecimal, percent, percentFromDecimal } from "@/lib/format";
import type { EclRun as Run, SegmentRow, TrendPoint } from "@/lib/ecl/types";

const LABEL = { 1: "Performing", 2: "SICR", 3: "Credit impaired" } as const;
const STAGE_COLOR = {
  1: "text-brand-500",
  2: "text-amber-500",
  3: "text-red-500",
} as const;
const STEP_SLUG = [
  "setup",
  "pd",
  "lgd",
  "ead",
  "review",
  "compute",
  "sign-off",
];

const Card = ({
  title,
  children,
  className = "",
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) => (
  <section
    className={`flex flex-col rounded-xl border border-border-subtle bg-bg-default ${className}`}
  >
    <h2 className="border-b border-border-subtle px-5 py-3 text-sm font-medium text-content-emphasis">
      {title}
    </h2>
    {children}
  </section>
);

const MetricCard = ({ icon, label, value, meta }: { icon?: React.ReactNode; label: string; value: React.ReactNode; meta: React.ReactNode }) => (
  <div className="flex flex-col gap-1 rounded-xl border border-border-subtle bg-bg-default p-4">
    <p className="flex items-center gap-1.5 text-sm text-content-subtle">{icon}{label}</p>
    <p className="text-2xl font-semibold tabular-nums tracking-tight text-content-emphasis">{value}</p>
    <p className="text-xs text-content-subtle">{meta}</p>
  </div>
);

/** Populated overview: hero, stage + reconciliation cards, trend, segments, runs in progress, provenance. */
export function EclOverview({
  run,
  trend,
  segments,
  inProgress,
}: {
  run: Run;
  trend: TrendPoint[];
  segments: SegmentRow[];
  inProgress: Run[];
}) {
  // Shares and chart heights are display floats only; amounts are formatted from the decimal strings.
  const total = fromDecimal(run.totalEcl) || 1;
  const data = trend.map((t) => ({ date: new Date(t.reportingDate), values: { month: t.month, s1: fromDecimal(t.s1), s2: fromDecimal(t.s2), s3: fromDecimal(t.s3) } }));
  return (
    <>
      <section className="rounded-xl border border-border-subtle bg-bg-default p-6">
        <p className="text-sm text-content-subtle">
          Total ECL · {run.name} ·{" "}
          {run.signedOffAt
            ? `signed off ${date(run.signedOffAt.slice(0, 10))}`
            : "awaiting sign off"}
        </p>
        <p className="mt-2 font-display text-4xl font-semibold tracking-tight text-content-emphasis tabular-nums">
          <span className="mr-2 text-xl text-content-subtle">
            {run.currency}
          </span>
          {moneyFromDecimal(run.totalEcl)}
        </p>
        <p className="mt-2 flex flex-wrap items-center gap-3 text-sm text-content-subtle">
          {run.deltaVsPrior != null && (
            <span
              className={
                fromDecimal(run.deltaVsPrior) >= 0 ? "text-red-600" : "text-green-600"
              }
            >
              {fromDecimal(run.deltaVsPrior) >= 0 ? "+" : ""}
              {percentFromDecimal(run.deltaVsPrior, 1)} vs previous run
            </span>
          )}
          <span>
            Coverage {percentFromDecimal(run.coverage)} · exposure {run.currency}{" "}
            {compact(fromDecimal(run.exposure))}
          </span>
        </p>
      </section>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {run.stages.map((s) => (
          <MetricCard
            key={s.stage}
            icon={
              <span
                className={`block size-2 rounded-full bg-current ${STAGE_COLOR[s.stage]}`}
              />
            }
            label={`Stage ${s.stage} · ${LABEL[s.stage]}`}
            value={moneyFromDecimal(s.ecl)}
            meta={
              <>
                {percentFromDecimal(s.share, 1)} of exposure · coverage{" "}
                {percent(fromDecimal(s.ecl) / fromDecimal(s.exposure) || 0)}
              </>
            }
          />
        ))}
        <MetricCard
          label="Reconciliation"
          value={`${run.checksPassed} / ${run.checksTotal} passed`}
          meta={
            <Link
              href={`/ecl/runs/${run.id}/reconciliation`}
              className="text-brand-600 hover:underline"
            >
              View checks
            </Link>
          }
        />
      </div>
      <Card title="Total ECL by stage, last 8 runs">
        <div className="flex flex-wrap gap-4 px-5 pt-4 text-xs text-content-subtle">
          {([1, 2, 3] as const).map((n) => (
            <span key={n} className="flex items-center gap-1.5">
              <span
                className={`size-2 rounded-full bg-current ${STAGE_COLOR[n]}`}
              />
              Stage {n}
            </span>
          ))}
        </div>
        <div className="h-64 px-2 pb-2">
          <TimeSeriesChart
            type="bar"
            data={data}
            series={([1, 2, 3] as const).map((n) => ({
              id: `s${n}`,
              isActive: true,
              valueAccessor: (d) => d.values[`s${n}`],
              colorClassName: STAGE_COLOR[n],
            }))}
            tooltipContent={(d) => (
              <div className="min-w-40 p-2 text-xs">
                <p className="mb-1 font-medium text-content-emphasis">
                  {d.values.month}
                </p>
                {([1, 2, 3] as const).map((n) => (
                  <p key={n} className="flex justify-between gap-4">
                    <span className="text-content-subtle">Stage {n}</span>
                    <span className="tabular-nums">
                      {compact(d.values[`s${n}`])}
                    </span>
                  </p>
                ))}
              </div>
            )}
          >
            <YAxis showGridLines tickFormat={compact} />
            <XAxis tickFormat={(dt) => data.find((x) => +x.date === +dt)?.values.month ?? ""} />
            <Bars />
          </TimeSeriesChart>
        </div>
      </Card>
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <Card title="ECL by segment">
          <ul className="flex flex-col gap-4 p-5">
            {segments.map((s) => (
              <li key={s.segment} className="flex flex-col gap-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-content-emphasis">{s.segment}</span>
                  <span className="tabular-nums text-content-default">
                    {moneyFromDecimal(s.ecl)}{" "}
                    <span className="text-content-subtle">
                      · {percent(fromDecimal(s.ecl) / total, 1)}
                    </span>
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-bg-subtle">
                  <div
                    className="h-full rounded-full bg-brand-500"
                    style={{ width: `${(fromDecimal(s.ecl) / total) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Runs in progress">
          <ul className="flex flex-col divide-y divide-border-subtle">
            {inProgress.length === 0 && (
              <li className="p-5 text-sm text-content-subtle">
                No runs in progress.
              </li>
            )}
            {inProgress.map((r) => (
              <li
                key={r.id}
                className="flex flex-wrap items-center gap-3 px-5 py-4"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-content-emphasis">
                    <span className="mr-1 font-mono text-xs text-content-subtle">
                      {r.ref}
                    </span>
                    {r.name}
                  </p>
                  <p className="mt-1 flex items-center gap-2 text-xs text-content-subtle">
                    {r.step ? (
                      <>
                        <span className="size-1.5 animate-pulse rounded-full bg-brand-500" />
                        Step {r.step} of 7
                        {r.stepLabel ? ` · ${r.stepLabel}` : ""}
                      </>
                    ) : (
                      <>Submitted by {r.createdBy}</>
                    )}
                  </p>
                </div>
                <RunStatusBadge status={r.status} />
                <LinkButton
                  variant={
                    r.status === "needs-review" ? "primary" : "secondary"
                  }
                  href={
                    r.status === "needs-review"
                      ? `/ecl/runs/${r.id}/summary`
                      : r.status === "computing"
                        ? `/ecl/runs/new/compute?run=${r.id}`
                        : `/ecl/runs/new/${STEP_SLUG[(r.step ?? 1) - 1]}?run=${r.id}`
                  }
                >
                  {r.status === "needs-review" ? "Review" : "Continue"}
                </LinkButton>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <p className="font-mono text-xs text-content-subtle">
        Figures from {run.name} · engine {run.engine} ·{" "}
        <Link href={`/ecl/runs/${run.id}/inputs`} className="hover:underline">
          inputs
        </Link>
      </p>
    </>
  );
}

/** Empty overview: guidance, what you'll need (with templates), ghost dashboard preview. */
export function EclOverviewEmpty() {
  const files = (SERVICE_PAGES.ecl as LiveServicePage).inputs;
  const blurb: Record<string, string> = {
    "PD workbook": "Monthly staging snapshots",
    "LGD workbook": "Customer collateral",
    "EAD workbook": "Loan exposures",
  };
  return (
    <>
      <div className="rounded-xl border border-border-subtle bg-bg-default py-10">
        <EmptyState
          icon={Calculator}
          title="No ECL runs yet"
          description="Upload PD, LGD and EAD workbooks to compute your first provision."
        >
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
            <LinkButton
              href="/ecl/runs/new"
              variant="brand"
              icon={<Plus aria-hidden />}
            >
              New run
            </LinkButton>
            <LinkButton href="/ecl/sample?run=1">
              Try with sample data
            </LinkButton>
            <LinkButton href="/ecl/setup/templates" variant="outline">
              Download templates
            </LinkButton>
          </div>
        </EmptyState>
      </div>
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-content-emphasis">
          What you&apos;ll need
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {files.map((f) => (
            <div
              key={f.name}
              className="flex flex-col gap-3 rounded-xl border border-border-subtle bg-bg-default p-5"
            >
              <p className="text-sm text-content-emphasis">
                {f.name.replace(" workbook", "")}{" "}
                <span className="text-content-subtle">· {blurb[f.name]}</span>
              </p>
              <ul className="flex flex-col gap-1">
                {f.columns
                  .filter((c) => c.required)
                  .slice(0, 4)
                  .map((c) => (
                    <li
                      key={c.name}
                      className="font-mono text-xs text-content-default"
                    >
                      {c.name}
                    </li>
                  ))}
              </ul>
              <a
                href={f.template}
                download
                className="mt-auto inline-flex items-center gap-1.5 text-sm text-brand-600 hover:underline"
              >
                <Download aria-hidden className="size-4" />
                Template
              </a>
            </div>
          ))}
        </div>
      </section>
      <div aria-hidden className="grid gap-4 opacity-40 md:grid-cols-[2fr_1fr]">
        <div className="h-56 animate-pulse rounded-xl bg-bg-subtle" />
        <div className="h-56 animate-pulse rounded-xl bg-bg-subtle" />
      </div>
    </>
  );
}

const IN_PROGRESS = ["draft", "validating", "ready", "computing", "needs-review", "returned"];
/** Overview from GET /ecl/dashboard (latest computed run, trend, segments) plus the runs still in flight. */
export function EclOverviewLive({ forceEmpty }: { forceEmpty?: boolean }) {
  const dash = useDashboard(), runs = useRunList({ status: IN_PROGRESS.join(","), limit: 10 });
  if (dash.isPending || dash.error) return <QueryState q={dash} />;
  const run = dash.data.latest;
  if (forceEmpty || !run) return <EclOverviewEmpty />;
  return <EclOverview run={run} trend={dash.data.trend} segments={dash.data.segments} inProgress={(runs.data?.items ?? []).filter((r) => IN_PROGRESS.includes(r.status)).slice(0, 3)} />;
}
