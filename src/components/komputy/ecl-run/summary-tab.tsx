import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, CheckCircle2, Lock, TriangleAlert } from "lucide-react";
import { DonutChart } from "@/components/komputy/charts/donut-chart";
import {
  DeltaText,
  Hero,
  Metric,
  STAGE_BG,
  STAGE_FILL,
  Section,
  card,
  td,
  th,
} from "@/components/komputy/ecl-run/ui";
import { isComputed } from "@/lib/entitlements";
import type { EclRun as Run, SegmentRow } from "@/lib/ecl/types";
import { compact, date, fromDecimal as f, moneyFromDecimal, percent, percentFromDecimal } from "@/lib/format";
import { cn } from "@/lib/utils";

/** R1 summary: headline, stage cards, ECL by segment, stage split, sign-off and exceptions tiles. */
export function SummaryTab({
  run,
  segments,
  exceptionsByCategory,
  signOff,
}: {
  run: Run;
  segments: SegmentRow[];
  exceptionsByCategory: Record<string, number>;
  signOff?: ReactNode;
}) {
  if (!isComputed(run))
    return (
      <p className={cn(card, "p-6 text-sm text-content-subtle")}>
        This run hasn&apos;t been computed yet.{" "}
        <Link
          href={`/ecl/runs/new/review?run=${run.id}`}
          className="font-medium text-brand-700 hover:underline"
        >
          Continue the run
        </Link>
      </p>
    );
  if (run.loans === 0)
    return (
      <div className="flex items-start gap-3 rounded-xl border border-content-warning/20 bg-bg-warning p-4 text-sm text-content-warning">
        <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
        <p className="flex-1">
          No loans were in scope for this run. Usually the run&apos;s reporting
          date doesn&apos;t match the EAD file&apos;s Reporting Date, so every
          exposure row was excluded. Rerun with the file&apos;s date.
        </p>
        <Link
          href={`/ecl/runs/${run.id}/exceptions`}
          className="font-medium underline"
        >
          See why
        </Link>
      </div>
    );
  const delta = run.deltaVsPrior == null ? null : f(run.deltaVsPrior);
  const excText =
    Object.entries(exceptionsByCategory)
      .filter(([, v]) => v)
      .map(([k, v]) => `${k} ${v}`)
      .join(" · ") || "None";
  return (
    <>
      <Hero
        label={`Total ECL · ${date(run.reportingDate)}`}
        currency={run.currency}
        value={moneyFromDecimal(run.totalEcl)}
        delta={delta != null && <DeltaText value={delta} suffix=" vs previous run" />}
        sub={`Coverage ${percentFromDecimal(run.coverage)} of ${run.currency} ${compact(f(run.exposure))}`}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {run.stages.map((s) => (
          <Metric
            key={s.stage}
            dot={s.stage}
            label={`Stage ${s.stage}`}
            value={moneyFromDecimal(s.ecl)}
            meta={`${percentFromDecimal(s.share, 1)} of exposure · coverage ${percent(f(s.ecl) / f(s.exposure) || 0)}`}
          />
        ))}
        <Metric
          label="Reconciliation"
          value={`${run.checksPassed} / ${run.checksTotal} passed`}
          meta={
            <Link
              href={`/ecl/runs/${run.id}/reconciliation`}
              className="font-medium text-brand-700 hover:underline"
            >
              View checks
            </Link>
          }
        />
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Section title="ECL by segment">
          <div className={cn(card, "overflow-x-auto")}>
            <table className="w-full min-w-[540px] text-sm tabular-nums">
              <caption className="sr-only">ECL by segment</caption>
              <thead className="border-b border-border-subtle bg-bg-muted">
                <tr>
                  {[
                    "Segment",
                    `Exposure · ${run.currency}`,
                    `ECL · ${run.currency}`,
                    "Coverage",
                    "Δ vs previous",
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
                {segments.map((s) => (
                  <tr key={s.segment} className="hover:bg-bg-muted">
                    <th scope="row" className={cn(td, "text-left font-medium")}>
                      <Link
                        href={`/ecl/results?run=${run.id}&segment=${encodeURIComponent(s.segment)}`}
                        className="text-content-emphasis hover:underline"
                      >
                        {s.segment}
                      </Link>
                    </th>
                    <td className={cn(td, "text-right")}>
                      {compact(f(s.exposure))}
                    </td>
                    <td className={cn(td, "text-right")}>{moneyFromDecimal(s.ecl)}</td>
                    <td className={cn(td, "text-right")}>
                      {percentFromDecimal(s.coverage)}
                    </td>
                    <td className={cn(td, "text-right")}>
                      {s.delta == null ? "n/a" : <DeltaText value={f(s.delta)} />}
                    </td>
                  </tr>
                ))}
                <tr className="bg-bg-muted font-medium text-content-emphasis">
                  <th scope="row" className={cn(td, "text-left")}>
                    Total
                  </th>
                  <td className={cn(td, "text-right")}>{compact(f(run.exposure))}</td>
                  <td className={cn(td, "text-right")}>{moneyFromDecimal(run.totalEcl)}</td>
                  <td className={cn(td, "text-right")}>
                    {percentFromDecimal(run.coverage)}
                  </td>
                  <td className={cn(td, "text-right")}>
                    {delta == null ? "n/a" : <DeltaText value={delta} />}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </Section>
        <Section title="Stage split">
          <div
            className={cn(
              card,
              "flex flex-col items-center gap-5 p-5 sm:flex-row lg:flex-col xl:flex-row",
            )}
          >
            <DonutChart
              size={140}
              title="Exposure by stage"
              data={run.stages.map((s) => ({
                label: `Stage ${s.stage}`,
                value: f(s.share),
                fill: STAGE_FILL[s.stage],
              }))}
              center={
                <>
                  <span className="text-base font-semibold text-content-emphasis">
                    {compact(f(run.totalEcl))}
                  </span>
                  <span className="text-xs text-content-subtle">Total ECL</span>
                </>
              }
            />
            <table className="text-xs tabular-nums">
              <caption className="sr-only">Exposure and ECL by stage</caption>
              <thead>
                <tr>
                  <td />
                  <th
                    scope="col"
                    className="px-2 pb-1 text-right font-medium text-content-subtle"
                  >
                    Exposure
                  </th>
                  <th
                    scope="col"
                    className="px-2 pb-1 text-right font-medium text-content-subtle"
                  >
                    ECL
                  </th>
                  <th
                    scope="col"
                    className="px-2 pb-1 text-right font-medium text-content-subtle"
                  >
                    Coverage
                  </th>
                </tr>
              </thead>
              <tbody>
                {run.stages.map((s) => (
                  <tr key={s.stage}>
                    <th
                      scope="row"
                      className="flex items-center gap-1.5 py-1 pr-2 text-left font-normal text-content-subtle"
                    >
                      <span
                        aria-hidden
                        className={cn("size-2 rounded-full", STAGE_BG[s.stage])}
                      />
                      Stage {s.stage}
                    </th>
                    <td className="px-2 py-1 text-right">
                      {compact(f(s.exposure))}
                    </td>
                    <td className="px-2 py-1 text-right text-content-emphasis">
                      {compact(f(s.ecl))}
                    </td>
                    <td className="px-2 py-1 text-right">
                      {percent(f(s.ecl) / f(s.exposure) || 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {run.status === "signed-off" ? (
          <div className="flex items-center gap-4 rounded-xl border border-content-success/20 bg-bg-success p-5">
            <Lock aria-hidden className="size-5 text-content-success" />
            <p className="text-sm text-content-emphasis">
              Signed off {run.signedOffAt && date(run.signedOffAt)} by{" "}
              {run.reviewer}
              <span className="block text-xs text-content-subtle">
                Inputs and results are locked.
              </span>
            </p>
          </div>
        ) : (
          <div className={cn(card, "flex items-center gap-4 p-5")}>
            <CheckCircle2 aria-hidden className="size-5 text-content-subtle" />
            <p className="text-sm text-content-emphasis">Not signed off yet</p>
          </div>
        )}
        <Link
          href={`/ecl/runs/${run.id}/exceptions`}
          className={cn(
            card,
            "flex items-center gap-4 p-5 transition-colors hover:border-border-default hover:bg-bg-muted",
          )}
        >
          <p className="flex-1 text-sm text-content-emphasis">
            Exceptions {run.exceptions}
            <span className="block text-xs text-content-subtle">{excText}</span>
          </p>
          <ArrowRight aria-hidden className="size-4 text-content-subtle" />
        </Link>
      </div>
      {signOff}
    </>
  );
}
