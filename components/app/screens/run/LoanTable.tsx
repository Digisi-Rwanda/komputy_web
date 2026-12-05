"use client";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/app/atoms/Button";
import { StatusChip } from "@/components/app/atoms/StatusChip";
import type { LoanV } from "@/lib/app/adapters/run";
import { TD, TH, fmt, pct, stageStatus } from "./parts";

/** Loans in server order (sort=ecl, highest first), keyset paged: "Show more" fetches the next 100. Each row opens the loan drill-down. */
export function LoanTable({ loans, total, base, showSegment, caption, compact, more, loading }: { loans: LoanV[]; total?: number; base: string; showSegment?: boolean; caption: string; compact?: boolean; more?: { has: boolean; busy: boolean; load: () => void }; loading?: boolean }) {
  const max = Math.max(...loans.map((l) => l.ecl), 0) || 1;
  const td = cn(TD, compact && "py-1.5");
  return (
    <>
      <div className="-mx-5 overflow-x-auto">
        <table className="w-full min-w-[760px] font-mono text-[0.8rem] text-ink tabular-nums" aria-busy={loading}>
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-y border-line bg-fill">
              <th scope="col" className={cn(TH, "pl-5")}>Loan ID</th>
              <th scope="col" className={TH}>Customer</th>
              {showSegment && <th scope="col" className={TH}>Segment</th>}
              <th scope="col" className={TH}>Stage</th>
              <th scope="col" className={cn(TH, "text-right")}>PD</th>
              <th scope="col" className={cn(TH, "text-right")}>LGD</th>
              <th scope="col" className={cn(TH, "text-right")}>EAD</th>
              <th scope="col" className={cn(TH, "pr-5 text-right")}>ECL</th>
            </tr>
          </thead>
          <tbody>
            {loans.map((l) => (
              <tr key={l.id} className="relative border-b border-line hover:bg-wash">
                <th scope="row" className={cn(td, "max-w-52 truncate pl-5 text-left font-normal")}>
                  <Link href={`${base}/loans/${encodeURIComponent(l.id)}`} title={l.id} className="text-blue after:absolute after:inset-0 hover:underline focus-visible:outline-2 focus-visible:outline-blue">{l.id}</Link>
                </th>
                <td className={cn(td, "max-w-40 truncate")} title={l.customer}>{l.customer}</td>
                {showSegment && <td className={cn(td, "max-w-40 truncate font-ui")} title={l.segment}>{l.segment}</td>}
                <td className={td}><StatusChip status={stageStatus(l.stage)} /></td>
                <td className={cn(td, "text-right")}>{pct(l.pd, 1)}</td>
                <td className={cn(td, "text-right")}>{pct(l.lgd, 1)}</td>
                <td className={cn(td, "text-right")}>{fmt(l.ead || l.outstanding)}</td>
                <td className={cn(td, "pr-5")}>
                  <span className="flex items-center justify-end gap-3">
                    <span aria-hidden className="h-2.5 w-20 bg-fill"><span className="block h-full bg-blue" style={{ width: `${(l.ecl / max) * 100}%` }} /></span>
                    <span className="min-w-24 text-right">{fmt(l.ecl)}{l.capped && <span className="ml-1 text-s2-ink" title="Capped at outstanding">*</span>}</span>
                    <ChevronRight aria-hidden className="size-3.5 text-subtle" />
                  </span>
                </td>
              </tr>
            ))}
            {!loans.length && <tr><td colSpan={8} className="px-5 py-8 text-center font-ui text-sm text-body">{loading ? "Loading loans…" : "No loans match. Clear a filter or search for another ID."}</td></tr>}
          </tbody>
        </table>
      </div>
      {(more?.has || (total != null && total > loans.length)) && (
        <div className="mt-3 flex items-center justify-between gap-3 font-mono text-[0.68rem] tracking-[0.05em] text-body uppercase tabular-nums">
          <span>Showing {loans.length.toLocaleString("en-US")}{total != null ? ` of ${total.toLocaleString("en-US")}` : ""} loans</span>
          {more?.has && <Button size="sm" loading={more.busy} onClick={more.load}>Show 100 more</Button>}
        </div>
      )}
    </>
  );
}
