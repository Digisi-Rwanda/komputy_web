"use client";

import Link from "next/link";
import { Suspense } from "react";
import { EclOverviewEmpty } from "@/components/komputy/ecl/overview";
import { RunPicker } from "@/components/komputy/ecl/run-picker";
import { ApiError } from "@/lib/api/client";
import { useExplorer, useLoan, useSegments } from "@/lib/ecl/results";
import { useComputedRuns } from "@/lib/ecl/runs";
import { toast } from "sonner";
import { ArrowRight, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import { StackedBars } from "@/components/komputy/charts/stacked-bars";
import { Waterfall } from "@/components/komputy/charts/waterfall";
import {
  ExportMenu,
  Hero,
  QueryState,
  Kv,
  Metric,
  STAGE_BG,
  Section,
  StagePill,
  card,
  td,
  th,
} from "@/components/komputy/ecl-run/ui";
import type { EclRun as Run, Explorer as Explore, LoanDetail, SegmentRow as SegmentResult } from "@/lib/ecl/types";
import { addDecimal, compact, date, fromDecimal as f, moneyFromDecimal as m, percent, percentFromDecimal as pct, subDecimal } from "@/lib/format";
import { cn } from "@/lib/utils";

type LoanRow = Explore["top"][number];
const topCsv = (rows: LoanRow[]) => () => [["Loan", "Customer", "Segment", "Stage", "Outstanding", "ECL", "Capped"], ...rows.map((l) => [l.id, l.customer, l.segment, l.stage, l.outstanding, l.ecl, l.capped ? "yes" : ""])];

const base = (runId: string) => `/ecl/results?run=${runId}`;

function Crumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-1.5 text-sm"
    >
      {items.map((c, i) => (
        <span key={c.label} className="flex items-center gap-1.5">
          {i > 0 && (
            <span aria-hidden className="text-content-muted">
              /
            </span>
          )}
          {c.href ? (
            <Link
              href={c.href}
              className="text-content-subtle hover:text-content-emphasis"
            >
              {c.label}
            </Link>
          ) : (
            <span
              aria-current="page"
              className="font-medium text-content-emphasis"
            >
              {c.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}

function TopLoans({
  run,
  rows,
  segment,
}: {
  run: Run;
  rows: LoanRow[];
  segment?: string;
}) {
  return (
    <div className={cn(card, "overflow-x-auto")}>
      <table className="w-full min-w-[520px] text-sm tabular-nums">
        <caption className="sr-only">
          Top loans by ECL{segment ? ` in ${segment}` : ""}
        </caption>
        <thead className="border-b border-border-subtle bg-bg-muted">
          <tr>
            {[
              "Loan",
              "Segment",
              "Stage",
              `ECL · ${run.currency}`,
              "Coverage",
            ].map((h, i) => (
              <th
                key={h}
                scope="col"
                className={cn(th, i > 2 ? "text-right" : "text-left")}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border-subtle">
          {rows.map((l) => (
            <tr key={l.id} className="hover:bg-bg-muted">
              <td className={td}>
                <Link
                  href={`${base(run.id)}&segment=${encodeURIComponent(l.segment)}&loan=${encodeURIComponent(l.id)}`}
                  className="font-mono text-xs text-content-emphasis hover:underline"
                >
                  {l.id}
                </Link>
                {l.capped && (
                  <span className="ml-2">
                    <ToneBadge tone="warning">Capped</ToneBadge>
                  </span>
                )}
              </td>
              <td className={cn(td, "text-content-default")}>{l.segment}</td>
              <td className={td}>
                <StagePill stage={l.stage} />
              </td>
              <td
                className={cn(
                  td,
                  "text-right font-medium text-content-emphasis",
                )}
              >
                {m(l.ecl)}
              </td>
              <td className={cn(td, "text-right text-content-subtle")}>
                {percent(f(l.ecl) / f(l.outstanding) || 0)}
              </td>
            </tr>
          ))}
          {!rows.length && (
            <tr>
              <td
                colSpan={5}
                className="px-4 py-8 text-center text-content-subtle"
              >
                No loans.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

const sizeChart = (sizes: Explore["sizes"], height: number) => (
  <StackedBars
    title="ECL by loan size (outstanding)"
    data={sizes}
    x={(d) => d.bucket}
    format={compact}
    height={height}
    series={[
      {
        key: "ecl",
        label: "ECL",
        value: (d) => f(d.ecl),
        fill: "fill-brand-500",
        dot: "bg-brand-500",
      },
    ]}
  />
);

/** R10 portfolio view. */
export function Portfolio({
  run,
  segments,
  explore,
}: {
  run: Run;
  segments: SegmentResult[];
  explore: Explore;
}) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Crumbs items={[{ label: "Portfolio" }]} />
        <span className="ml-auto">
          <ExportMenu name={`${run.name}-portfolio`} rows={topCsv(explore.top)} />
        </span>
      </div>
      <Hero
        label="Total ECL"
        currency={run.currency}
        value={m(run.totalEcl)}
        sub={`${explore.loans.toLocaleString("en-US")} loans · coverage ${pct(run.coverage)}`}
      />
      <div className="grid gap-4 md:grid-cols-3">
        {explore.stages.map((s) => (
          <Metric
            key={s.stage}
            dot={s.stage}
            label={`Stage ${s.stage}`}
            value={`${run.currency} ${compact(f(s.ecl))}`}
            meta={`${percent(f(s.ecl) / f(run.totalEcl) || 0, 1)} of total ECL`}
          />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="ECL by segment">
          <ul className={cn(card, "divide-y divide-border-subtle")}>
            {segments.map((s) => (
              <li key={s.segment}>
                <Link
                  href={`${base(run.id)}&segment=${encodeURIComponent(s.segment)}`}
                  className="flex items-center gap-4 px-5 py-3 text-sm transition-colors first:rounded-t-xl hover:bg-bg-muted"
                >
                  <span className="w-28 truncate font-medium text-content-emphasis">
                    {s.segment}
                  </span>
                  <span className="flex-1 text-right tabular-nums">
                    {m(s.ecl)}
                  </span>
                  <span className="w-16 text-right text-xs text-content-subtle">
                    {pct(s.coverage)}
                  </span>
                  <ArrowRight
                    aria-hidden
                    className="size-4 text-content-subtle"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </Section>
        <Section title="ECL distribution by loan size">
          <div className={cn(card, "p-5")}>{sizeChart(explore.sizes, 180)}</div>
        </Section>
      </div>
      <Section title="Top 10 loans by ECL">
        <TopLoans run={run} rows={explore.top} />
      </Section>
    </>
  );
}

/** R11 segment view. */
export function SegmentView({
  run,
  seg,
  segments,
  explore,
}: {
  run: Run;
  seg: SegmentResult;
  segments: SegmentResult[];
  explore: Explore;
}) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Crumbs
          items={[
            { label: "Portfolio", href: base(run.id) },
            { label: seg.segment },
          ]}
        />
        <span className="flex flex-wrap gap-1">
          {segments.map((s) => (
            <Link
              key={s.segment}
              href={`${base(run.id)}&segment=${encodeURIComponent(s.segment)}`}
              aria-current={s.segment === seg.segment ? "page" : undefined}
              className={cn(
                "rounded-lg px-2.5 py-1 text-sm transition-colors",
                s.segment === seg.segment
                  ? "bg-brand-50 font-medium text-brand-700"
                  : "text-content-subtle hover:bg-bg-muted hover:text-content-emphasis",
              )}
            >
              {s.segment}
            </Link>
          ))}
        </span>
        <span className="ml-auto">
          <ExportMenu name={`${run.name}-${seg.segment}`} rows={topCsv(explore.top)} />
        </span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Metric
          label={`Exposure · ${run.currency}`}
          value={compact(f(seg.exposure))}
        />
        <Metric label={`ECL · ${run.currency}`} value={m(seg.ecl)} />
        <Metric label="Coverage" value={pct(seg.coverage)} />
        <Metric label="Loans" value={explore.loans.toLocaleString("en-US")} />
        <Metric label="Cure rate" value={m(explore.cureRate, 4)} />
      </div>
      <Section title="Stage split (exposure)">
        <div className={cn(card, "flex flex-col gap-3 p-5")}>
          <div
            role="img"
            aria-label={explore.stages
              .map((s) => `Stage ${s.stage} ${pct(s.share, 1)}`)
              .join(", ")}
            className="flex h-3 gap-0.5 overflow-hidden rounded-full"
          >
            {explore.stages.map((s) => (
              <span
                key={s.stage}
                className={STAGE_BG[s.stage]}
                style={{ width: `${f(s.share) * 100}%` }}
              />
            ))}
          </div>
          <p className="flex flex-wrap gap-4 text-xs text-content-subtle">
            {explore.stages.map((s) => (
              <span key={s.stage} className="flex items-center gap-1.5">
                <span
                  aria-hidden
                  className={cn("size-2 rounded-full", STAGE_BG[s.stage])}
                />
                Stage {s.stage} {pct(s.share, 1)}
              </span>
            ))}
          </p>
        </div>
      </Section>
      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="LGD summary">
          <div className={cn(card, "p-5")}>
            <Kv
              items={[
                ["Average LGD", pct(explore.avgLgd, 1)],
                ["Loans in segment", explore.loans.toLocaleString("en-US")],
              ]}
            />
          </div>
        </Section>
        <Section title="ECL by loan size">
          <div className={cn(card, "p-5")}>{sizeChart(explore.sizes, 160)}</div>
        </Section>
      </div>
      <Section title="Top contributors">
        <TopLoans run={run} rows={explore.top} segment={seg.segment} />
      </Section>
    </>
  );
}

/** R12 loan view: inputs, collateral, build-up, and the monthly table whose discounted losses tie to the ECL. */
export function LoanView({ run, loan }: { run: Run; loan: LoanDetail }) {
  const l = loan;
  const discounted = addDecimal(...loan.schedule.map((r) => r.discounted));
  const capCut = subDecimal(loan.eclBeforeCap, l.ecl);
  const capped = f(capCut) > 0.005;
  const copy = () => {
    void navigator.clipboard
      ?.writeText(location.href)
      .then(() => toast.success("Loan link copied"))
      .catch(() => toast.error("Couldn't copy the link"));
  };
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Crumbs
          items={[
            { label: "Portfolio", href: base(run.id) },
            {
              label: l.segment,
              href: `${base(run.id)}&segment=${encodeURIComponent(l.segment)}`,
            },
            { label: l.id },
          ]}
        />
        <span className="ml-auto flex gap-2">
          <Button
            size="sm"
            variant="secondary"
            icon={<Link2 className="size-4" />}
            text="Copy loan link"
            className="w-fit"
            onClick={copy}
          />
          <ExportMenu name={l.id} rows={() => [["Month", "Since origination", "Balance", "EAD", "Marginal PD", "LGD", "Credit loss", "Discounted"], ...loan.schedule.map((r) => [r.month, r.sinceOrigination, r.balance, r.ead, r.pd, r.lgd, r.loss, r.discounted])]} />
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="font-mono text-xl font-display font-medium tracking-[-0.01em] text-content-emphasis">
          {l.id}
        </h2>
        <ToneBadge tone="neutral">{l.customer}</ToneBadge>
        <StagePill stage={l.stage} />
        <ToneBadge tone="neutral">{l.segment}</ToneBadge>
        {l.capped && <ToneBadge tone="warning">Capped</ToneBadge>}
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className={cn(card, "p-5")}>
          <Kv
            columns={3}
            items={[
              ["Outstanding", m(l.outstanding)],
              ["EIR", pct(loan.eir, 2)],
              ["Reporting date", date(loan.reportingDate)],
              ["Treatment", loan.treatment ?? "n/a"],
              ["PD rule", loan.pdRule ?? "n/a"],
              ["Projection rows", String(loan.schedule.length)],
            ]}
          />
        </div>
        <div className={cn(card, "flex flex-col gap-2 p-5")}>
          <p className="text-sm font-medium text-content-emphasis">
            Collateral
          </p>
          <p className="text-sm tabular-nums text-content-default">
            Discounted collateral{" "}
            <span className="font-medium text-content-emphasis">
              {m(loan.discountedCollateral)}
            </span>
          </p>
        </div>
      </div>
      <Section title="ECL buildup">
        <div className={cn(card, "p-5")}>
          <Waterfall
            title={`ECL buildup for ${l.id}`}
            height={200}
            increaseIsBad={false}
            steps={[
              {
                label: "Discounted losses",
                value: f(loan.eclBeforeCap),
                kind: "total",
              },
              ...(capped
                ? [{ label: "Cap at outstanding", value: -f(capCut) }]
                : []),
              { label: "ECL", value: f(l.ecl), kind: "total" as const },
            ]}
          />
          <p className="mt-2 font-mono text-xs text-content-subtle">
            Σ discounted monthly losses {m(discounted)}
            {capped ? ` minus cap ${m(capCut)}` : ""} = ECL{" "}
            {m(l.ecl)}
          </p>
        </div>
      </Section>
      <Section title="Monthly ECL schedule">
        <div className={cn(card, "overflow-x-auto")}>
          <table className="w-full min-w-[820px] text-sm tabular-nums">
            <caption className="sr-only">
              Monthly ECL schedule for {l.id}
            </caption>
            <thead className="border-b border-border-subtle bg-bg-muted">
              <tr>
                {[
                  "Month",
                  "Since origination",
                  `Balance · ${run.currency}`,
                  `EAD · ${run.currency}`,
                  "Marginal PD",
                  "LGD",
                  "Credit loss",
                  "Discounted",
                ].map((h, i) => (
                  <th
                    key={h}
                    scope="col"
                    className={cn(th, i ? "text-right" : "text-left")}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {loan.schedule.map((r) => (
                <tr key={r.month}>
                  <td className={td}>{r.month}</td>
                  <td className={cn(td, "text-right")}>{r.sinceOrigination}</td>
                  <td className={cn(td, "text-right")}>{m(r.balance)}</td>
                  <td className={cn(td, "text-right")}>{m(r.ead)}</td>
                  <td className={cn(td, "text-right font-mono")}>
                    {m(r.pd, 4)}
                  </td>
                  <td className={cn(td, "text-right")}>
                    {pct(r.lgd, 1)}
                  </td>
                  <td className={cn(td, "text-right")}>
                    {m(r.loss)}
                  </td>
                  <td className={cn(td, "text-right text-content-emphasis")}>
                    {m(r.discounted)}
                  </td>
                </tr>
              ))}
              <tr className="bg-bg-muted font-medium text-content-emphasis">
                <th scope="row" colSpan={7} className={cn(td, "text-left")}>
                  Total (before cap)
                </th>
                <td className={cn(td, "text-right")}>{m(discounted)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-content-subtle md:hidden">
          The monthly table is easiest to read on desktop.
        </p>
      </Section>
    </>
  );
}

/** Results explorer (R10-R12) over GET /ecl/computed-runs; defaults to the latest signed-off run. */
export function ResultsView({ runId, segment, loanId }: { runId?: string; segment?: string; loanId?: string }) {
  const runs = useComputedRuns();
  if (runs.isPending || runs.error) return <QueryState q={runs} />;
  const computed = runs.data;
  const run = computed.find((r) => r.id === runId) ?? computed.find((r) => r.status === "signed-off") ?? computed[0];
  if (!run) return <EclOverviewEmpty />;
  return (
    <>
      <Suspense><RunPicker label="Run" param="run" value={run.id} runs={computed} /></Suspense>
      <ResultsBody key={run.id} run={run} segment={segment} loanId={loanId} />
    </>
  );
}

function ResultsBody({ run, segment, loanId }: { run: Run; segment?: string; loanId?: string }) {
  const segs = useSegments(run.id);
  const seg = segs.data?.find((s) => s.segment === segment);
  const explore = useExplorer(run.id, seg?.segment);
  const loan = useLoan(run.id, loanId);
  if (loanId) {
    if (loan.error && !(loan.error instanceof ApiError && loan.error.isNotFound)) return <QueryState q={loan} />;
    if (loan.isPending) return <QueryState q={loan} />;
    return loan.data ? <LoanView run={run} loan={loan.data} />
      : <p className="rounded-xl border border-content-error/20 bg-bg-error px-4 py-3 text-sm text-content-error">Loan {loanId} isn&apos;t in this run.</p>;
  }
  if (segs.isPending || segs.error) return <QueryState q={segs} />;
  if (explore.isPending || explore.error) return <QueryState q={explore} />;
  return seg ? <SegmentView run={run} seg={seg} segments={segs.data} explore={explore.data} /> : <Portfolio run={run} segments={segs.data} explore={explore.data} />;
}
