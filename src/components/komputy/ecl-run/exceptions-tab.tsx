"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import {
  Kv,
  Pills,
  QueryState,
  card,
  td,
  th,
} from "@/components/komputy/ecl-run/ui";
import { toast } from "sonner";
import { useGenerateReport } from "@/lib/ecl/reports";
import { useExceptions } from "@/lib/ecl/results";
import type { ExceptionRow as Exception } from "@/lib/ecl/types";
import { moneyFromDecimal } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Tone } from "@/types/ui";

const TONE: Record<string, Tone> = {
  "Input validation": "info",
  "PD match": "neutral",
  "ECL cap": "warning",
  Reconciliation: "negative",
};

/** R3 exceptions: category filter (server side), keyset paged table, detail sheet (input row, acknowledgement), CSV export of the full register (ecl.report "exceptions"). */
export function ExceptionsTab({
  runId,
  currency,
}: {
  runId: string;
  currency: string;
}) {
  const [cat, setCat] = useState("all");
  const [open, setOpen] = useState<Exception | null>(null);
  const gen = useGenerateReport();
  const all = useExceptions(runId, {});
  const q = useExceptions(runId, { category: cat === "all" ? undefined : cat });
  const list = q.data?.pages.flatMap((p) => p.rows) ?? [];
  const counts = all.data?.pages[0]?.counts ?? {};
  const total = all.data?.pages[0]?.total ?? 0;
  if (all.isPending || all.error) return <QueryState q={all} />;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Pills
          label="Category"
          value={cat}
          onChange={setCat}
          options={[
            { value: "all", label: "All", count: total },
            ...Object.entries(counts).map(([k, v]) => ({
              value: k,
              label: k,
              count: v,
            })),
          ]}
        />
        <span className="ml-auto">
          <Button
            size="sm"
            variant="secondary"
            className="w-fit"
            text="Download exceptions (CSV)"
            loading={gen.isPending}
            onClick={() =>
              gen.mutate(
                { runId, kind: "exceptions", format: "csv" },
                {
                  onSuccess: (got) => { if (!got) toast("Still building the export", { description: "It will appear in Reports, Recent exports." }); },
                  onError: (e) => toast.error(e.message),
                },
              )
            }
          />
        </span>
      </div>
      <div className={cn(card, "overflow-x-auto")}>
        <table className="w-full min-w-[760px] text-sm">
          <caption className="sr-only">Exceptions</caption>
          <thead className="border-b border-border-subtle bg-bg-muted">
            <tr>
              {[
                "Category",
                "Loan",
                "Rule",
                "Detail",
                "Impact",
                `Amount · ${currency}`,
              ].map((h, i) => (
                <th
                  key={h}
                  scope="col"
                  className={cn(th, i === 5 ? "text-right" : "text-left")}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {list.map((r) => (
              <tr
                key={r.id}
                onClick={() => setOpen(r)}
                className="cursor-pointer hover:bg-bg-muted"
              >
                <td className={td}>
                  <ToneBadge tone={TONE[r.category] ?? "neutral"}>
                    {r.category}
                  </ToneBadge>
                </td>
                <td className={td}>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpen(r);
                    }}
                    className="font-mono text-xs text-content-emphasis hover:underline"
                  >
                    {r.loan}
                  </button>
                </td>
                <td className={cn(td, "font-mono text-xs")}>{r.rule}</td>
                <td className={cn(td, "text-content-default")}>{r.detail}</td>
                <td className={cn(td, "text-content-default")}>{r.impact}</td>
                <td className={cn(td, "text-right tabular-nums")}>
                  {moneyFromDecimal(r.amount)}
                </td>
              </tr>
            ))}
            {!list.length && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-content-subtle"
                >
                  No exceptions in this category.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-xs text-content-subtle">
          Showing {list.length.toLocaleString("en-US")} of {(q.data?.pages[0]?.total ?? 0).toLocaleString("en-US")}. The full register is in the run bundle.
        </p>
        {q.hasNextPage && (
          <Button size="sm" variant="secondary" className="w-fit" text="Load more" loading={q.isFetchingNextPage} onClick={() => void q.fetchNextPage()} />
        )}
      </div>
      <Sheet open={open !== null} onOpenChange={(v) => !v && setOpen(null)}>
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-border-subtle px-6 py-4">
            <Sheet.Title className="text-lg font-semibold text-content-emphasis">
              Exception details
            </Sheet.Title>
            <Sheet.Close asChild>
              <button
                type="button"
                aria-label="Close"
                className="rounded-md p-1 text-content-subtle hover:bg-bg-muted"
              >
                <X className="size-4" />
              </button>
            </Sheet.Close>
          </div>
          {open && (
            <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-6 py-5">
              <Kv
                columns={1}
                items={[
                  ["Category", open.category],
                  ["Loan", open.loan],
                  ["Rule", open.rule],
                  ["Detail", open.detail],
                  ["Impact", open.impact],
                ]}
              />
              <div>
                <p className="mb-2 text-xs text-content-subtle">Input row</p>
                <Kv
                  columns={2}
                  items={[
                    ["Dataset", open.dataset],
                    ["Loan ID", open.loan],
                    ["Customer ID", open.customer],
                    [open.rule || "Field", open.value || "(blank)"],
                  ]}
                />
              </div>
              <div>
                <p className="mb-1 text-xs text-content-subtle">Acknowledgement</p>
                <p className="text-sm text-content-default">Not acknowledged: included in the exceptions register.</p>
              </div>
            </div>
          )}
          <div className="flex justify-end border-t border-border-subtle px-6 py-4">
            <Button
              variant="secondary"
              size="sm"
              text="Close"
              className="w-fit"
              onClick={() => setOpen(null)}
            />
          </div>
        </div>
      </Sheet>
    </div>
  );
}
