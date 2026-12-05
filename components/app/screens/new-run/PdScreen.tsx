"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { SummaryStrip } from "@/components/app/molecules/Cards";
import {
  Pagination,
  Segmented,
  Tabs,
} from "@/components/app/molecules/Controls";
import { usePd } from "@/lib/hooks/ecl-wizard";
import type { PdLoanV, PdSegV } from "@/lib/app/adapters/wizard";
import { Section, WizardFooter, WizardGate, WizardHeader, useWizard } from "./wizard";
import { Chip, StageChip, TD, TH } from "./parts";
import { PdTerms } from "./PdTerms";
import {
  AcceptWarnings,
  ChecksList,
  DatasetFiles,
  DatasetStatus,
  blockedReason,
  useDataset,
} from "./Dataset";

/** PdTerms and LoansTable read one segment of the PD preview. */
export type PdData = PdSegV;
type Tab = "checks" | "loans" | "terms";

/** P13-P17 · PD step: upload → engine checks → review (checks, loans, term structure) → accept. */
export function PdScreen() {
  return (
    <WizardGate>
      <Pd />
    </WizardGate>
  );
}

function Pd() {
  const { id, run } = useWizard();
  const ds = run!.pd;
  const { up, validate } = useDataset(id, ds, "PD");
  const blocking = ds.phase === "blocking";
  const results = !up.active && (blocking || ds.phase === "review" || ds.phase === "accepted");
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <WizardHeader at="pd" caption="PD · 1 of 3" pdError={blocking} needsFixing={blocking} />
      <DatasetFiles runId={id!} ds={ds} kind="PD" up={up} editable={run!.editable} />
      {results ? <Results /> : <DatasetStatus runId={id!} ds={ds} kind="PD" uploading={up.active} validate={validate} />}
      <WizardFooter
        back={["/ecl/runs/new", "details"]}
        next="/ecl/runs/new/lgd"
        nextLabel="Continue to LGD"
        blocked={blockedReason(ds, "PD", up.active)}
      />
    </div>
  );
}

function Results() {
  const { id, run, dto } = useWizard();
  const ds = run!.pd;
  const sp = useSearchParams();
  const pd = usePd(id, dto, ds.checks, ds.phase === "accepted");
  const blocking = ds.phase === "blocking";
  const t = sp.get("tab");
  const [tab, setTab] = useState<Tab>(!blocking && (t === "loans" || t === "terms") ? t : "checks");
  const [segName, setSeg] = useState<string | null>(null);
  const seg = pd?.segments.find((s) => s.segment === segName) ?? pd?.segments[0];
  const noPreview = blocking || !seg;
  return (
    <Section>
      <div className="p-4 pb-0">
        <SummaryStrip passed={ds.counts.passed} review={ds.counts.review} blocking={ds.counts.block}>
          {blocking
            ? "Fix the blocking items and upload again."
            : ds.counts.review
              ? ds.phase === "accepted"
                ? "Review items accepted."
                : "Read the items to review, then accept them below."
              : "Nothing to accept. You can continue."}
        </SummaryStrip>
        {pd && (
          <p className="mt-3 font-mono text-[0.7rem] tracking-[0.05em] text-body uppercase tabular-nums">
            <b className="font-medium text-ink">Checked</b> {ds.rows?.toLocaleString("en-US") ?? pd.rows} rows · {pd.segments.length} segments · {pd.period} · engine{" "}
            <span className="normal-case">{pd.engine}</span>
          </p>
        )}
        <div className="mt-4 flex flex-wrap items-end gap-4 border-b border-line">
          <Tabs
            label="PD results"
            className="border-b-0"
            value={tab}
            onChange={setTab}
            items={[
              { value: "checks", label: "Checks", count: ds.counts.review + ds.counts.block },
              { value: "loans", label: "Loans", disabled: noPreview },
              { value: "terms", label: "PD term structure", disabled: noPreview },
            ]}
          />
          {blocking && (
            <Chip tone="grey" className="mb-2">
              Available once blocking checks pass
            </Chip>
          )}
        </div>
        {tab !== "checks" && pd && pd.segments.length > 1 && (
          <div className="mt-3 flex flex-wrap items-center gap-4 overflow-x-auto">
            <span className="font-mono text-[0.7rem] tracking-[0.05em] text-body uppercase">Segment</span>
            <Segmented
              label="Segment"
              value={seg!.segment}
              onChange={setSeg}
              items={pd.segments.map((s) => ({ value: s.segment, label: s.segment }))}
            />
          </div>
        )}
      </div>
      <div role="tabpanel" aria-label={tab}>
        {tab === "checks" || !seg ? (
          <>
            <ChecksList checks={ds.checks} />
            {blocking && (
              <p className="m-4 border border-line-blue bg-wash px-4 py-3 font-ui text-sm text-ink">
                <b className="font-medium">Blocking checks can&apos;t be accepted.</b> Replace the file or add the missing month above,
                and the checks run again automatically.
              </p>
            )}
          </>
        ) : tab === "loans" ? (
          <div className="p-4">
            <LoansTable rows={seg.loans} total={seg.loansTotal} caption={`${seg.period} · ${seg.segment}`} />
          </div>
        ) : (
          <PdTerms key={seg.segment} data={seg} initialStep={sp.get("step")} />
        )}
      </div>
      <div className="p-4">
        <AcceptWarnings runId={id!} ds={ds} kind="PD" />
      </div>
    </Section>
  );
}

export function LoansTable({
  rows,
  total,
  caption,
  flag,
  clearFlag,
  title,
}: {
  rows: PdLoanV[];
  total: number;
  caption?: string;
  flag?: string | null;
  clearFlag?: () => void;
  title?: React.ReactNode;
}) {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const size = 10;
  const shown = rows.filter(
    (r) =>
      (!flag || r.flag === flag) &&
      r.id.toLowerCase().includes(q.trim().toLowerCase()),
  );
  const pageRows = shown.slice((page - 1) * size, page * size);
  return (
    <div className="border border-line">
      {title}
      <div className="flex flex-wrap items-center gap-3 px-4 py-3">
        <span className="relative flex w-72 max-w-full items-center">
          <Search
            aria-hidden
            strokeWidth={1.5}
            className="pointer-events-none absolute left-3 size-4 text-body"
          />
          <input
            type="search"
            aria-label="Search Loan ID"
            placeholder="Search Loan ID…"
            value={q}
            onChange={(e) => (setQ(e.target.value), setPage(1))}
            className="h-9 w-full border border-line-2 pr-3 pl-9 font-ui text-sm outline-none focus:border-blue focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-blue"
          />
        </span>
        {flag && (
          <span className="inline-flex h-7 items-center gap-1.5 border border-line-blue bg-wash pl-2.5 font-ui text-[0.8rem] text-ink">
            <span className="text-body">Flag:</span>{" "}
            <span className="font-mono">{flag}</span>
            <button
              type="button"
              aria-label={`Remove filter ${flag}`}
              onClick={() => (clearFlag?.(), setPage(1))}
              className="grid size-7 place-items-center text-body hover:text-ink focus-visible:outline-2 focus-visible:outline-blue"
            >
              <X strokeWidth={1.5} className="size-3.5" />
            </button>
          </span>
        )}
        <span className="ml-auto font-mono text-[0.68rem] tracking-[0.05em] text-body uppercase tabular-nums">
          {shown.length} loan-months{caption ? ` · ${caption}` : ""}
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem] border-collapse font-ui text-sm text-ink">
          <thead>
            <tr>
              {["Loan ID", "Segment", "Reporting month", "Staging", "", "Next month staging"].map((h, i) => (
                <th key={i} scope="col" className={TH}>
                  {h || <span className="sr-only">to</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageRows.map((r) => (
              <tr key={`${r.id}-${r.month}`} className="hover:bg-fill">
                <td className={cn(TD, "relative", r.to === "off" && "before:absolute before:inset-y-0 before:left-0 before:w-[3px] before:bg-s2")}>
                  <span className="font-mono text-[0.78rem] whitespace-nowrap text-blue">{r.id}</span>
                  {r.flag && (
                    <span className="ml-2 border border-line-2 bg-fill px-1 font-mono text-[0.6rem] text-body">{r.flag}</span>
                  )}
                </td>
                <td className={cn(TD, "max-w-40 truncate")}>{r.segment}</td>
                <td className={cn(TD, "font-mono text-[0.78rem]")}>{r.month}</td>
                <td className={TD}>
                  <StageChip s={r.from} />
                </td>
                <td className={cn(TD, "text-body")} aria-hidden>
                  →
                </td>
                <td className={TD}>
                  {r.to ? <StageChip s={r.to} /> : <span className="font-mono text-[0.7rem] text-body uppercase">Last month</span>}
                </td>
              </tr>
            ))}
            {!pageRows.length && (
              <tr>
                <td colSpan={6} className="px-3 py-6 text-center text-body">
                  No loans match.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-3 px-4 py-2.5">
        <span className="font-mono text-[0.68rem] tracking-[0.05em] text-body uppercase tabular-nums">
          Showing {pageRows.length} of {flag || q ? shown.length : total} · sorted by reporting month
        </span>
        <Pagination
          className="ml-auto [&>span:first-child]:hidden"
          page={page}
          pageSize={size}
          total={shown.length}
          onChange={setPage}
        />
      </div>
    </div>
  );
}
