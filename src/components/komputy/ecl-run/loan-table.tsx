"use client";

import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import {
  QueryState,
  StagePill,
  card,
  td,
  th,
} from "@/components/komputy/ecl-run/ui";
import { download, toCsv } from "@/lib/csv";
import { useLoans, useSegments } from "@/lib/ecl/results";
import { moneyFromDecimal, percentFromDecimal } from "@/lib/format";
import { cn } from "@/lib/utils";

const PAGE = 10;

/** R2 loan-level results: stage/segment/flag filters, search, CSV export, open loan in the explorer. */
export function LoanTable({
  runId,
  total,
  currency,
}: {
  runId: string;
  total: number;
  currency: string;
}) {
  const [q, setQ] = useState("");
  const [stage, setStage] = useState("");
  const [segment, setSegment] = useState("");
  const [capped, setCapped] = useState(false);
  const [page, setPage] = useState(0);
  // Filters run server side; rows arrive in keyset pages of 100 and are shown 10 at a time.
  const search = useDeferredValue(q.trim());
  const loans = useLoans(runId, { segment: segment || undefined, stage: stage || undefined, q: search || undefined, capped: capped ? "true" : undefined });
  const segs = useSegments(runId);
  const list = loans.data?.pages.flatMap((x) => x.rows) ?? [];
  const matched = loans.data?.pages[0]?.total ?? 0;
  const pages = Math.max(1, Math.ceil(matched / PAGE)),
    p = Math.min(page, pages - 1);
  const go = (n: number) => {
    setPage(n);
    if ((n + 1) * PAGE > list.length && loans.hasNextPage) void loans.fetchNextPage();
  };
  const clear = () => {
    setQ("");
    setStage("");
    setSegment("");
    setCapped(false);
    setPage(0);
  };
  const head = [
    "Loan",
    "Stage",
    "Outstanding",
    "EAD",
    "PD (lifetime)",
    "LGD",
    "ECL",
    "Flags",
    "",
  ];
  return (
    <div className="flex flex-col gap-4">
      <nav aria-label="Breadcrumb" className="text-sm text-content-subtle">
        <Link
          href={`/ecl/runs/${runId}/results`}
          className="hover:text-content-emphasis"
        >
          Portfolio
        </Link>
        {segment && (
          <>
            {" "}
            / <span className="text-content-emphasis">{segment}</span>
          </>
        )}
      </nav>

      <div className="flex flex-wrap items-center gap-2">
        <Select
          aria-label="Stage"
          value={stage}
          onChange={(e) => {
            setStage(e.target.value);
            setPage(0);
          }}
          className="h-8 w-32 text-sm"
        >
          <option value="">All stages</option>
          {[1, 2, 3].map((s) => (
            <option key={s} value={s}>
              Stage {s}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Segment"
          value={segment}
          onChange={(e) => {
            setSegment(e.target.value);
            setPage(0);
          }}
          className="h-8 w-36 text-sm"
        >
          <option value="">All segments</option>
          {(segs.data ?? []).map((s) => s.segment).sort().map((s) => (
            <option key={s}>{s}</option>
          ))}
        </Select>
        <label className="flex items-center gap-2 text-sm text-content-default">
          <input
            type="checkbox"
            checked={capped}
            onChange={(e) => {
              setCapped(e.target.checked);
              setPage(0);
            }}
            className="rounded border-border-default text-brand-600 focus:ring-brand-500"
          />
          Capped only
        </label>
        <div className="relative w-full sm:ml-auto sm:w-56">
          <Search
            aria-hidden
            className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-content-subtle"
          />
          <Input
            aria-label="Find loan"
            placeholder="Find loan"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
            className="h-8 pl-8"
          />
        </div>
        <Button
          size="sm"
          variant="secondary"
          text="Export CSV"
          className="w-fit"
          onClick={() =>
            download(`${runId}-loans.csv`, toCsv([
              ["Loan", "Customer", "Segment", "Stage", `Outstanding ${currency}`, `EAD ${currency}`, "PD", "LGD", `ECL ${currency}`, "Capped"],
              ...list.map((r) => [r.id, r.customer, r.segment, r.stage, r.outstanding, r.ead, r.pd, r.lgd, r.ecl, r.capped ? "yes" : ""]),
            ]))
          }
        />
      </div>
      {loans.isPending || loans.error ? (
        <QueryState q={loans} />
      ) : list.length ? (
        <div className={cn(card, "overflow-x-auto")}>
          <table className="w-full min-w-[860px] text-sm tabular-nums">
            <caption className="sr-only">Loan results</caption>
            <thead className="border-b border-border-subtle bg-bg-muted">
              <tr>
                {head.map((h, i) => (
                  <th
                    key={i}
                    scope="col"
                    className={cn(
                      th,
                      i >= 2 && i <= 6 ? "text-right" : "text-left",
                    )}
                  >
                    {h || <span className="sr-only">Open</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {list.slice(p * PAGE, p * PAGE + PAGE).map((r) => (
                <tr key={r.id} className="hover:bg-bg-muted">
                  <td className={td}>
                    <span className="block font-mono text-xs text-content-emphasis">
                      {r.id}
                    </span>
                    <span className="text-xs text-content-subtle">
                      {r.customer}
                    </span>
                  </td>
                  <td className={td}>
                    <StagePill stage={r.stage} />
                  </td>
                  <td className={cn(td, "text-right")}>
                    {moneyFromDecimal(r.outstanding)}
                  </td>
                  <td className={cn(td, "text-right")}>{moneyFromDecimal(r.ead)}</td>
                  <td className={cn(td, "text-right font-mono")}>{moneyFromDecimal(r.pd, 4)}</td>
                  <td className={cn(td, "text-right")}>
                    {percentFromDecimal(r.lgd, 1)}
                  </td>
                  <td
                    className={cn(
                      td,
                      "text-right font-medium text-content-emphasis",
                    )}
                  >
                    {moneyFromDecimal(r.ecl)}
                  </td>
                  <td className={td}>
                    {r.capped ? (
                      <ToneBadge tone="warning">Capped</ToneBadge>
                    ) : (
                      <span className="text-content-muted">None</span>
                    )}
                  </td>
                  <td className={td}>
                    <Link
                      href={`/ecl/results?run=${runId}&segment=${encodeURIComponent(r.segment)}&loan=${r.id}`}
                      aria-label={`Open loan ${r.id}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:underline"
                    >
                      Open
                      <ArrowRight aria-hidden className="size-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {pages > 1 && (
            <div className="flex items-center justify-between border-t border-border-subtle px-4 py-2 text-sm text-content-subtle">
              <span>
                Page {p + 1} of {pages}
              </span>
              <span className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  text="Previous"
                  className="w-fit"
                  disabled={p === 0}
                  onClick={() => go(p - 1)}
                />
                <Button
                  size="sm"
                  variant="secondary"
                  text="Next"
                  className="w-fit"
                  disabled={p >= pages - 1 || loans.isFetchingNextPage}
                  onClick={() => go(p + 1)}
                />
              </span>
            </div>
          )}
        </div>
      ) : (
        <div
          className={cn(
            card,
            "flex flex-col items-center gap-3 py-12 text-sm text-content-subtle",
          )}
        >
          No loans match these filters.
          <Button
            size="sm"
            variant="secondary"
            text="Clear filters"
            className="w-fit"
            onClick={clear}
          />
        </div>
      )}
      <p className="text-xs text-content-subtle">
        Showing {matched.toLocaleString("en-US")} of{" "}
        {total.toLocaleString("en-US")} loans. Every loan is in Loan detail.xlsx
        (Outputs).
      </p>
    </div>
  );
}
