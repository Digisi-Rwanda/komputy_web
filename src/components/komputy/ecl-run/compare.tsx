"use client";

import type { ReactNode } from "react";
import { ArrowLeftRight, Info, TriangleAlert } from "lucide-react";
import { RunPicker } from "@/components/komputy/ecl/run-picker";
import { Waterfall } from "@/components/komputy/charts/waterfall";
import {
  DeltaText,
  QueryState,
  Section,
  card,
  td,
  th,
} from "@/components/komputy/ecl-run/ui";
import { useCompare } from "@/lib/ecl/results";
import { useComputedRuns } from "@/lib/ecl/runs";
import type { EclRun as Run } from "@/lib/ecl/types";
import { compact, fromDecimal as f, moneyFromDecimal as m, percentFromDecimal, subDecimal } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Compare page: picks A and B among computed runs (?a, ?b), defaulting to the two latest. */
export function CompareView({ a: aId, b: bId }: { a?: string; b?: string }) {
  const runs = useComputedRuns();
  if (runs.isPending || runs.error) return <QueryState q={runs} />;
  const computed = runs.data;
  const b = computed.find((r) => r.id === bId) ?? computed[0];
  const a = computed.find((r) => r.id === aId && r.id !== b?.id) ?? computed.find((r) => r.id !== b?.id);
  if (!a || !b)
    return <p className="rounded-[20px] border-l-4 border-content-info bg-bg-default px-4 py-3 text-sm text-content-default shadow-card ring-1 ring-navy-900/5">Compare needs two computed runs. Compute another run to see how ECL moved.</p>;
  return <Compare a={a} b={b} runs={computed} />;
}

/** R9 compare: key figures, ECL movement waterfall, stage migration, by segment. */
export function Compare({ a, b, runs }: { a: Run; b: Run; runs: Run[] }) {
  const q = useCompare(a.id, b.id);
  const d = subDecimal(b.totalEcl, a.totalEcl);
  const kpi: [string, string, string, ReactNode][] = [
    [
      `Total ECL · ${b.currency}`,
      m(a.totalEcl),
      m(b.totalEcl),
      <span key="d" className="flex flex-col items-end">
        {m(d)}
        <DeltaText value={f(d) / f(a.totalEcl) || 0} />
      </span>,
    ],
    [
      `Exposure · ${b.currency}`,
      compact(f(a.exposure)),
      compact(f(b.exposure)),
      compact(f(subDecimal(b.exposure, a.exposure))),
    ],
    [
      "Coverage",
      percentFromDecimal(a.coverage),
      percentFromDecimal(b.coverage),
      `${((f(b.coverage) - f(a.coverage)) * 100).toFixed(2)} pp`,
    ],
    [
      "Loans",
      a.loans.toLocaleString("en-US"),
      b.loans.toLocaleString("en-US"),
      (b.loans - a.loans).toLocaleString("en-US"),
    ],
  ];
  const sameEngine = a.engine === b.engine;
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <RunPicker label="Run A" param="a" value={a.id} runs={runs} />
        <ArrowLeftRight aria-hidden className="size-4 text-content-subtle" />
        <RunPicker label="Run B" param="b" value={b.id} runs={runs} />
      </div>
      <p
        className={cn(
          "flex items-center gap-3 rounded-[20px] border-l-4 bg-bg-default py-3 pl-4 pr-4 text-sm text-content-default shadow-card ring-1 ring-navy-900/5",
          sameEngine ? "border-content-info" : "border-content-warning",
        )}
      >
        <span className={cn("inline-flex size-8 shrink-0 items-center justify-center rounded-full", sameEngine ? "bg-bg-info text-content-info" : "bg-bg-warning text-content-warning")}>
          {sameEngine ? (
            <Info aria-hidden className="size-4" />
          ) : (
            <TriangleAlert aria-hidden className="size-4" />
          )}
        </span>
        {sameEngine
          ? `Engine versions equal (${a.engine}).`
          : `Engine versions differ (${a.engine} to ${b.engine}). Part of the movement may come from methodology changes.`}
      </p>
      <div className={cn(card, "relative overflow-x-auto")}>
        <table className="w-full min-w-[560px] text-sm tabular-nums">
          <caption className="sr-only">Key figures, run A versus run B</caption>
          <thead className="border-b border-border-subtle bg-bg-muted">
            <tr>
              <th scope="col" className={cn(th, "text-left")}>
                Measure
              </th>
              <th scope="col" className={cn(th, "text-right")}>
                {a.name}
              </th>
              <th scope="col" className={cn(th, "text-right")}>
                {b.name}
              </th>
              <th scope="col" className={cn(th, "text-right")}>
                Δ
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {kpi.map(([k, x, y, z]) => (
              <tr key={k}>
                <th
                  scope="row"
                  className={cn(
                    td,
                    "text-left font-normal text-content-default",
                  )}
                >
                  {k}
                </th>
                <td className={cn(td, "text-right")}>{x}</td>
                <td
                  className={cn(
                    td,
                    "text-right font-medium text-content-emphasis",
                  )}
                >
                  {y}
                </td>
                <td className={cn(td, "text-right")}>{z}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {(q.isPending || q.error) && <QueryState q={q} />}
      {q.data && (<>
      <Section title="ECL movement">
        <div className={cn(card, "p-5")}>
          <Waterfall
            title={`ECL movement ${a.name} to ${b.name}`}
            steps={q.data.movement.map((s) => ({ ...s, value: f(s.value) }))}
          />
        </div>
      </Section>
      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Stage migration (loans)">
          <div className={cn(card, "overflow-x-auto p-5")}>
            <table className="w-full text-sm tabular-nums">
              <caption className="sr-only">
                Loans by stage in run A (rows) and run B (columns)
              </caption>
              <thead>
                <tr>
                  <td />
                  {["S1", "S2", "S3"].map((s) => (
                    <th
                      key={s}
                      scope="col"
                      className="px-3 py-1 text-right text-xs font-medium text-content-subtle"
                    >
                      {s}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {q.data.migration.map((r, i) => (
                  <tr key={i}>
                    <th
                      scope="row"
                      className="px-3 py-2 text-left text-xs font-medium text-content-subtle"
                    >
                      S{i + 1}
                    </th>
                    {r.map((v, j) => (
                      <td
                        key={j}
                        className={cn(
                          "px-3 py-2 text-right",
                          i === j
                            ? "font-medium text-content-emphasis"
                            : j > i
                              ? "text-content-warning"
                              : "text-content-success",
                        )}
                      >
                        {v.toLocaleString("en-US")}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-xs text-content-subtle">
              Rows: stage in {a.name}. Columns: stage in {b.name}. Loans in both
              runs only. Amber = deteriorated, green = improved.
            </p>
          </div>
        </Section>
        <Section title="By segment">
          <div className={cn(card, "relative overflow-x-auto")}>
            <table className="w-full min-w-[420px] whitespace-nowrap text-sm tabular-nums">
              <caption className="sr-only">ECL by segment, both runs</caption>
              <thead className="border-b border-border-subtle bg-bg-muted">
                <tr>
                  {["Segment", `ECL ${a.name}`, `ECL ${b.name}`, "Δ"].map(
                    (h, i) => (
                      <th
                        key={h}
                        scope="col"
                        className={cn(th, i ? "text-right" : "text-left")}
                      >
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {q.data.segments.map((s) => (
                  <tr key={s.segment}>
                    <th
                      scope="row"
                      className={cn(
                        td,
                        "text-left font-medium text-content-emphasis",
                      )}
                    >
                      {s.segment}
                    </th>
                    <td className={cn(td, "text-right")}>{m(s.a)}</td>
                    <td className={cn(td, "text-right")}>{m(s.b)}</td>
                    <td className={cn(td, "text-right")}>
                      {s.delta == null ? "n/a" : <DeltaText value={f(s.delta)} />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      </div>
      </>)}
    </>
  );
}
