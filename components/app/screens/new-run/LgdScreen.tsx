"use client";
import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, ArrowUpRight, Download, Info, SearchX } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/app/atoms/Button";
import { Label } from "@/components/app/atoms/Misc";
import { EmptyState, SummaryStrip } from "@/components/app/molecules/Cards";
import { Tabs } from "@/components/app/molecules/Controls";
import { C, SegmentBar, fmtCompact } from "@/components/app/charts";
import type { LgdV } from "@/lib/app/adapters/wizard";
import { useLgdLoan, useLgdLoans, usePreviews } from "@/lib/hooks/ecl-wizard";
import { LgdLoans } from "./LgdLoans";
import { Section, WizardFooter, WizardGate, WizardHeader, useWizard } from "./wizard";
import { Chip, TD, TH, csv, downloadText } from "./parts";
import { AcceptWarnings, ChecksList, DatasetFiles, DatasetStatus, blockedReason, useDataset } from "./Dataset";

type Tab = "checks" | "params" | "loans" | "exceptions";
const money = (v: number, d = 0) =>
  v.toLocaleString("en-US", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  });
const mono = "font-mono text-[0.68rem] tracking-[0.05em] text-body uppercase";
const COLOR: Record<string, string> = {
  s1: C.s1,
  blue: C.blue,
  off: "#C5D3D1",
};

/** P18-P19 · LGD step: collateral register → engine checks → parameters, loans walk-through, exceptions → accept. */
export function LgdScreen() {
  return (
    <WizardGate>
      <Lgd />
    </WizardGate>
  );
}

function Lgd() {
  const { id, run, dto } = useWizard();
  const ds = run!.lgd;
  const { up, validate } = useDataset(id, ds, "LGD");
  const { lgd, lgdParams } = usePreviews(dto);
  const results = !up.active && (ds.phase === "blocking" || ds.phase === "review" || ds.phase === "accepted");
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <WizardHeader at="lgd" caption="LGD · 2 of 3" needsFixing={ds.phase === "blocking"} />
      <DatasetFiles runId={id!} ds={ds} kind="LGD" up={up} editable={run!.editable} />
      {results ? <Results lgd={lgd} params={lgdParams} /> : <DatasetStatus runId={id!} ds={ds} kind="LGD" uploading={up.active} validate={validate} />}
      <WizardFooter
        back={["/ecl/runs/new/pd", "PD"]}
        next="/ecl/runs/new/ead"
        nextLabel="Continue to EAD"
        blocked={blockedReason(ds, "LGD", up.active)}
      />
    </div>
  );
}

function Results({ lgd, params }: { lgd: LgdV | null; params: { name: string; haircut: number | null; years: number | null; valid: boolean }[] }) {
  const { id, run } = useWizard();
  const ds = run!.lgd;
  const sp = useSearchParams();
  const [tab, setTab] = useState<Tab>(() => {
    const t = sp.get("tab") as Tab | null;
    return sp.get("loan") ? "loans" : t && ["checks", "params", "loans", "exceptions"].includes(t) ? t : ds.counts.review || ds.counts.block ? "checks" : "params";
  });
  // Preview holds ≤ 5,000 loans; past that the list and each loan's Step 1 come from the server (N1, computed runs).
  // shortcut: server list = first 500 rows, filtered client-side; add server q/coverage/cursor paging if runs exceed that.
  const more = useLgdLoans(id, { limit: 500 }, tab === "loans" && !!lgd && lgd.loanCount > lgd.loans.length);
  const want = sp.get("loan") ?? more.data?.loans[0]?.id ?? null;
  const inPreview = !more.data && !!lgd?.loans.some((l) => l.id === want);
  const extra = useLgdLoan(id, want && !inPreview ? want : null);
  const total = lgd?.collateral.reduce((s, c) => s + c.value, 0) ?? 0;
  const seeExceptions = () => setTab("exceptions");
  const blocking = ds.phase === "blocking";
  if (!lgd)
    return (
      <Section className="p-4">
        <SummaryStrip passed={ds.counts.passed} review={ds.counts.review} blocking={ds.counts.block} />
        <ChecksList checks={ds.checks} />
        <AcceptWarnings runId={id!} ds={ds} kind="LGD" />
      </Section>
    );
  const coverage = lgd.coverage;
  return (
    <Section>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 p-4 pb-0">
          <SummaryStrip passed={ds.counts.passed} review={ds.counts.review} blocking={ds.counts.block}>
            {blocking ? "Fix the blocking items and upload again." : ds.counts.review ? (ds.phase === "accepted" ? "Review items accepted." : "Read the items to review, then accept them below.") : "Nothing to accept. You can continue."}
          </SummaryStrip>
          {lgd.provisional && (
            <p className="flex gap-3 border border-line-blue bg-wash px-4 py-3 font-ui text-sm text-ink">
              <Info aria-hidden strokeWidth={1.5} className="mt-0.5 size-[18px] shrink-0 text-blue" />
              Provisional: Total Customer Exposure uses this file&apos;s Outstanding Amount until the EAD file is validated. The EAD
              step recomputes it from the exposure file, which is what compute uses.
            </p>
          )}
          <Tabs
            label="LGD results"
            className="mt-1 overflow-x-auto"
            value={tab}
            onChange={setTab}
            items={[
              { value: "checks", label: "Checks", count: ds.counts.review + ds.counts.block },
              { value: "params", label: "Collateral parameters" },
              { value: "loans", label: "Loans & Step 1" },
              { value: "exceptions", label: "Exceptions", count: lgd.exceptionCount },
            ]}
          />
        </div>
        <div role="tabpanel" aria-label={tab} className="p-4">
          {tab === "params" && (
            <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
              <div className="min-w-0 border border-line">
                <div className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <Label as="h3">Collateral parameters</Label>
                  <span className={cn(mono, "ml-auto")}>
                    From setup ·{" "}
                    <Link
                      href="/ecl/setup"
                      className="inline-flex items-center gap-1 text-blue hover:underline"
                    >
                      Edit in setup{" "}
                      <ArrowUpRight strokeWidth={1.5} className="size-3.5" />
                    </Link>
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[40rem] border-collapse font-ui text-sm text-ink">
                    <thead>
                      <tr>
                        {[
                          "Collateral type",
                          "Haircut",
                          "Time to realize (years)",
                          "Loans",
                          "Value",
                          "Status",
                        ].map((h, i) => (
                          <th
                            key={h}
                            scope="col"
                            className={cn(
                              TH,
                              i > 0 && "text-right",
                              i === 5 && "text-center",
                            )}
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {!lgd.collateral.length && (
                        <tr><td colSpan={6} className="px-4 py-6 text-center font-ui text-sm text-body">No collateral type columns in this file. Every loan is unsecured.</td></tr>
                      )}
                      {lgd.collateral.map((c) => (
                        <tr key={c.type} className="hover:bg-fill">
                          <th
                            scope="row"
                            className={cn(TD, "text-left font-normal")}
                          >
                            {c.type}
                          </th>
                          <td className={TD}>
                            <span className="flex items-center justify-end gap-3">
                              <span aria-hidden className="h-1.5 w-12 bg-line">
                                <span
                                  className="block h-full bg-blue"
                                  style={{
                                    width: `${Math.min(100, Math.max(2, ((c.haircut ?? 0) / 0.5) * 100))}%`,
                                  }}
                                />
                              </span>
                              <span className="w-12 text-right font-mono text-[0.78rem] tabular-nums">
                                {c.haircut == null ? "-" : `${(c.haircut * 100).toFixed(1)}%`}
                              </span>
                            </span>
                          </td>
                          <td
                            className={cn(
                              TD,
                              "text-right font-mono text-[0.78rem] tabular-nums",
                            )}
                          >
                            {c.years == null ? "-" : c.years.toFixed(2)}
                          </td>
                          <td
                            className={cn(
                              TD,
                              "text-right font-mono text-[0.78rem] tabular-nums",
                            )}
                          >
                            {c.loans}
                          </td>
                          <td
                            className={cn(
                              TD,
                              "text-right font-mono text-[0.78rem] tabular-nums",
                            )}
                          >
                            {money(c.value)}
                          </td>
                          <td className={cn(TD, "text-center")}>
                            {c.valid ? <Chip tone="green">Used</Chip> : <Chip tone="amber">No parameters · counted as 0</Chip>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className={cn(mono, "px-4 py-2.5 tabular-nums")}>
                  {lgd.collateral.length} collateral types ·
                  total collateral{" "}
                  <span className="text-ink">{money(total)}</span>
                </p>
              </div>
              <div className="border border-line">
                <div className="p-4">
                  <Label as="h3">Collateral coverage</Label>
                  <p className="mt-2 font-display text-[2.5rem] leading-none tracking-[-0.03em] text-ink tabular-nums">
                    {coverage.pct.toFixed(1)}%
                  </p>
                  <p className={cn(mono, "mt-2 text-ink")}>
                    Discounted collateral ÷ outstanding · {run!.currency}
                  </p>
                  <div className="mt-4">
                    <SegmentBar
                      title="Collateral coverage by loans"
                      format={(v) => fmtCompact(v, 1)}
                      data={coverage.split.map((s) => ({
                        label: `${s.label} · ${s.loans} loans`,
                        value: s.amount,
                        color: COLOR[s.color],
                      }))}
                    />
                  </div>
                </div>
                <dl className="grid grid-cols-2 border-t border-line font-ui text-sm">
                  <div className="border-r border-line p-4">
                    <dt className="text-body">Discounted collateral</dt>
                    <dd className="mt-0.5 font-medium text-ink tabular-nums">
                      {run!.currency} {fmtCompact(coverage.discounted)}
                    </dd>
                  </div>
                  <div className="p-4">
                    <dt className="text-body">Outstanding</dt>
                    <dd className="mt-0.5 font-medium text-ink tabular-nums">
                      {run!.currency} {fmtCompact(coverage.outstanding)}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          )}
          {tab === "checks" && (
            <div className="-m-4">
              <ChecksList
                checks={ds.checks}
                action={(c) => (c.status !== "pass" && lgd.exceptionCount ? <SeeExc onClick={seeExceptions} /> : undefined)}
              />
            </div>
          )}
          {tab === "loans" &&
            (lgd.loans.length || extra.data ? (
              <LgdLoans
                walk={{
                  loans: more.data?.loans ?? lgd.loans, customers: lgd.customers, total: more.data?.total ?? lgd.loanCount,
                  split: more.data ? [more.data.counts.full, more.data.counts.partial, more.data.counts.none] : lgd.split,
                }}
                extra={extra.data}
              />
            ) : (
              <EmptyState icon={SearchX} title="No loans in this file" className="border border-line">
                The loan walk-through is available after validation reads at least one loan row.
              </EmptyState>
            ))}
          {tab === "exceptions" && <ExceptionsTable lgd={lgd} />}
        </div>
        <div className="p-4">
          <AcceptWarnings runId={id!} ds={ds} kind="LGD" />
        </div>
    </Section>
  );
}

const EXC_PAGE = 50;
function ExceptionsTable({ lgd }: { lgd: LgdV }) {
  const [n, setN] = useState(EXC_PAGE);
  const rows = lgd.exceptions;
  if (!rows.length)
    return <p className="border border-line px-4 py-8 text-center font-ui text-sm text-body">No exceptions. Every row was used as it is.</p>;
  return (
    <div className="border border-line">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[52rem] border-collapse font-ui text-sm text-ink">
          <thead>
            <tr>
              {["Category", "Customer", "Loan ID", "Field", "Value", "What happened", "Action taken"].map((h) => (
                <th key={h} scope="col" className={TH}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, n).map((e, i) => (
              <tr key={i} className="align-top hover:bg-fill">
                <td className={TD}><Chip tone="amber">{e.code}</Chip></td>
                <td className={cn(TD, "font-mono text-[0.78rem] whitespace-nowrap")}>{e.customer}</td>
                <td className={cn(TD, "font-mono text-[0.78rem] whitespace-nowrap text-blue")}>{e.loan}</td>
                <td className={TD}>{e.field}</td>
                <td className={cn(TD, "max-w-40 font-mono text-[0.75rem] break-words")}>{e.value || "-"}</td>
                <td className={cn(TD, "max-w-72 text-body")}>{e.issue}</td>
                <td className={cn(TD, "max-w-48")}>{e.action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-3 px-4 py-2.5">
        <span className={cn(mono, "tabular-nums")}>
          Showing {Math.min(n, rows.length).toLocaleString("en-US")} of {lgd.exceptionCount.toLocaleString("en-US")} · written to the Exception Report
          {lgd.exceptionCount > rows.length && ` · the report lists all ${lgd.exceptionCount.toLocaleString("en-US")}`}
        </span>
        {n < rows.length && (
          <Button size="sm" onClick={() => setN(n + EXC_PAGE)}>Show more</Button>
        )}
        <Button
          size="sm"
          className="ml-auto"
          onClick={() => downloadText("lgd-exceptions.csv", csv([["Category", "Dataset", "Customer", "Loan", "Field", "Value", "Issue", "Action"], ...rows.map((e) => [e.code, e.dataset, e.customer, e.loan, e.field, e.value, e.issue, e.action])]))}
        >
          <Download strokeWidth={1.5} className="size-3.5" /> Download CSV
        </Button>
      </div>
    </div>
  );
}

function SeeExc({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 pt-1 font-mono text-[0.7rem] tracking-[0.05em] whitespace-nowrap text-blue uppercase hover:underline focus-visible:outline-2 focus-visible:outline-blue"
    >
      See in exceptions <ArrowRight strokeWidth={1.5} className="size-3.5" />
    </button>
  );
}
