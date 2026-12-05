"use client";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { Pagination } from "@/components/app/molecules/Controls";
import type { Row } from "@/lib/app/adapters/leases";
import { NUM, TH, fmt } from "./parts";

/** Amortisation table, paged. First row is the open period. */
export function ScheduleTable({ rows, pageSize = 12, openFirst = true, note }: { rows: Row[]; pageSize?: number; openFirst?: boolean; note?: React.ReactNode }) {
  const [page, setPage] = useState(1);
  const td = "border-t border-line px-3 py-2 whitespace-nowrap";
  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] font-ui text-sm">
          <caption className="sr-only">Amortisation schedule, {rows.length} periods. Opening + interest − payment = closing.</caption>
          <thead><tr>{["Period", "Opening liability", "Interest", "Payment", "Closing liability", "ROU depreciation", "ROU closing"].map((h, i) => <th key={h} className={cn(TH, i && "text-right")}>{h}</th>)}</tr></thead>
          <tbody>
            {rows.slice((page - 1) * pageSize, page * pageSize).map((r, i) => {
              const open = openFirst && page === 1 && i === 0;
              return (
                <tr key={`${page}-${i}`} className={cn(open && "bg-wash")}>
                  <td className={td}>{r.period}{open && <span className="ml-2 border border-line-blue px-1.5 font-mono text-[0.62rem] text-blue uppercase">Open</span>}</td>
                  {[r.opening, r.interest, r.payment, r.closing, r.dep, r.rouClosing].map((v, j) => <td key={j} className={cn(td, NUM)}>{fmt(v)}</td>)}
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
