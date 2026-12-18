"use client";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { Pagination } from "@/components/app/molecules/Controls";
import type { Row } from "@/lib/app/adapters/leases";
import { NUM, TH, fmt } from "./parts";

/** Amortisation table, paged. First row is the open period. */
export function ScheduleTable({ rows, pageSize = 12, openFirst = true, note, loan }: { rows: Row[]; pageSize?: number; openFirst?: boolean; note?: React.ReactNode; /** toLoanRows: what is owed is a loan, with no right-of-use asset beside it. */ loan?: boolean }) {
  const [page, setPage] = useState(1);
  const td = "border-t border-line px-3 py-2 whitespace-nowrap";
  // what came on or off the books in the period (first recognition, a remeasurement, a termination): without it the first
  // row reads 0 + interest − payment = closing and does not add up. Taken from the row itself, so every row reconciles.
  const moved = (r: Row) => { const v = Math.round((r.closing - r.opening - r.interest + r.payment) * 100) / 100; return Math.abs(v) < 0.005 ? 0 : v; };
  const anyMoved = rows.some((r) => moved(r) !== 0);
  const impaired = rows.some((r) => r.impairment);
  const heads = ["Period", loan ? "Opening loan" : "Opening liability", ...(anyMoved ? ["New or changed"] : []), "Interest", "Payment", loan ? "Closing loan" : "Closing liability", ...(loan ? [] : ["ROU depreciation", ...(impaired ? ["ROU impairment"] : []), "ROU closing"])];
  return (
    <div>
      <div className="overflow-x-auto">
        <table className={cn("w-full font-ui text-sm", loan ? "min-w-[560px]" : "min-w-[760px]")}>
          <caption className="sr-only">Amortisation schedule, {rows.length} periods. Opening{anyMoved ? " + new or changed" : ""} + interest − payment = closing.</caption>
          <thead><tr>{heads.map((h, i) => <th key={h} className={cn(TH, i && "text-right")}>{h}</th>)}</tr></thead>
          <tbody>
            {rows.slice((page - 1) * pageSize, page * pageSize).map((r, i) => {
              const open = openFirst && page === 1 && i === 0;
              return (
                <tr key={`${page}-${i}`} className={cn(open && "bg-wash")}>
                  <td className={td}>{r.period}{open && <span className="ml-2 border border-line-blue px-1.5 font-mono text-[0.62rem] text-blue uppercase">Open</span>}</td>
                  {[r.opening, ...(anyMoved ? [moved(r)] : []), r.interest, r.payment, r.closing, ...(loan ? [] : [r.dep, ...(impaired ? [r.impairment ?? 0] : []), r.rouClosing])].map((v, j) => <td key={j} className={cn(td, NUM)}>{fmt(v)}</td>)}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-3 border-t border-line px-3 pt-3">
        <Pagination page={page} pageSize={pageSize} total={rows.length} onChange={setPage} className="min-w-72 flex-1" />
        {note && <p className="font-mono text-[0.66rem] tracking-[0.04em] text-body uppercase">{note}</p>}
      </div>
    </div>
  );
}
