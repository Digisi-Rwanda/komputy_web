"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Inbox } from "lucide-react";
import { toast } from "sonner";
import { Banner } from "@/components/blocks/dashboard/banner";
import { EmptyState } from "@/components/composed/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProgressBar } from "@/components/ui/progress-bar";
import { ToggleGroup } from "@/components/ui/toggle-group";
import { showCode } from "@/lib/code";
import { BUSY, useBatchAction, useIntakeBatch, usePatchItem, type IntakeBatch, type IntakeItem } from "@/lib/leases/intake";
import { cn } from "@/lib/utils";
import { LinkButton, QueryState } from "../lease-ui";
import { card, ITEM_STATUS, StatusChip, useWriteBlock } from "./intake-ui";
import { useIntakeNav } from "./upload-contracts";

const FILTERS = ["all", "ready", "needs_review", "error", "approved", "created"] as const;

/** Shared review queue for contract and spreadsheet batches. */
export function ReviewQueue({ code, onEditMapping }: { code: string; onEditMapping?: () => void }) {
  const q = useIntakeBatch(code);
  const act = useBatchAction(code), block = useWriteBlock(), nav = useIntakeNav();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const b = q.data;
  if (!b) return <QueryState q={q} className="h-96">{null}</QueryState>;
  const items = b.items ?? [];
  const shown = filter === "all" ? items : items.filter((i) => i.status === filter);
  const busy = BUSY.has(b.status) || items.some((i) => i.status === "extracting");
  const run = (a: "approve-ready" | "commit" | "cancel", ok: string) => act.mutate(a, { onSuccess: () => toast.success(ok), onError: (e) => toast.error(e.message) });
  const count = (f: (typeof FILTERS)[number]) => (f === "all" ? items.length : (b.counts as Record<string, number>)[f] ?? items.filter((i) => i.status === f).length);
  const closed = b.status === "done" || b.status === "cancelled" || b.status === "failed";

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
        <span className="font-mono text-xs text-content-emphasis">{showCode(b.code)}</span>
        <span className="min-w-0 truncate text-content-subtle">{b.fileNames.length === 1 ? b.fileNames[0] : `${b.fileNames.length} files`}</span>
        <span className="ml-auto flex flex-wrap gap-2">
          {onEditMapping && !closed && <Button variant="secondary" size="sm" className="w-auto rounded-full" text="Edit mapping" disabledTooltip={block} onClick={onEditMapping} />}
          {!closed && <Button variant="outline" size="sm" className="w-auto rounded-full" text="Cancel batch" disabledTooltip={block} onClick={() => run("cancel", "Batch cancelled")} />}
        </span>
      </div>

      {busy && (
        <section aria-live="polite" className={cn(card, "flex flex-col gap-2 p-5")}>
          <p className="text-sm text-content-emphasis">
            {b.status === "committing" ? "Creating draft leases" : b.kind === "documents" ? "Reading contracts" : "Reading the workbook"} · {b.progress}%{b.total ? ` of ${b.total}` : ""}
          </p>
          <ProgressBar value={b.progress} max={100} className="h-2 [&>div]:bg-brand-600" />
          <p className="text-xs text-content-subtle">Runs in the background. You can leave this page and come back from Import history.</p>
        </section>
      )}
      {b.status === "failed" && <Banner variant="error" title="This batch failed." description="Upload the files again. Nothing was created." />}
      {b.status === "cancelled" && <Banner variant="neutral" title="This batch was cancelled." description="Nothing was created." />}
      {b.status === "done" && (
        <Banner
          variant="info"
          icon={<CheckCircle2 className="text-content-success" />}
          title={`${b.counts.created} draft lease${b.counts.created === 1 ? "" : "s"} created`}
          description="Submit them for approval from the register."
          action={<LinkButton href="/leases/register?view=draft" variant="secondary" className="h-8 rounded-full">Open register</LinkButton>}
        />
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="max-w-full overflow-x-auto">
          <ToggleGroup
            selected={filter}
            selectAction={(f) => setFilter(f as typeof filter)}
            options={FILTERS.map((f) => ({ value: f, label: <span className="whitespace-nowrap">{f === "all" ? "All" : ITEM_STATUS[f][1]} <span className="tabular-nums text-content-subtle">{count(f)}</span></span> }))}
          />
        </div>
        <span className="ml-auto flex flex-wrap gap-2">
          <Button variant="secondary" className="w-auto rounded-full" text={`Approve all ready (${b.counts.ready})`} disabledTooltip={block ?? (b.counts.ready ? undefined : "Nothing is ready yet")} loading={act.isPending && act.variables === "approve-ready"} onClick={() => run("approve-ready", "Ready items approved")} />
          <Button variant="primary" className="w-auto rounded-full" text={`Create drafts (${b.counts.approved})`} disabledTooltip={block ?? (busy ? "Wait for processing to finish" : b.counts.approved ? undefined : "Approve at least one lease")} loading={act.isPending && act.variables === "commit"} onClick={() => run("commit", "Creating drafts")} />
        </span>
      </div>

      <div className={cn(card, "overflow-x-auto")}>
        <table className="w-full min-w-[640px] text-sm">
          <caption className="sr-only">Leases in this batch</caption>
          <thead className="text-left text-xs text-content-subtle">
            <tr className="border-b border-border-subtle">
              {["Reference", "Lease", b.kind === "documents" ? "File" : "Issues", "Status", ""].map((h, i) => <th key={i} scope="col" className="px-4 py-3 font-medium">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {shown.map((i) => (
              <tr key={i.id} className="border-t border-border-subtle first:border-t-0 hover:bg-bg-muted">
                <td className="px-4 py-3 font-mono text-xs text-content-emphasis">{i.ref || "Not set"}</td>
                <td className="max-w-64 truncate px-4 py-3 text-content-default">{i.name || <span className="text-content-subtle">Untitled</span>}</td>
                <td className="max-w-72 truncate px-4 py-3 text-xs text-content-subtle">
                  {b.kind === "documents" ? i.fileName : i.issues.length ? `${i.issues.length} issue${i.issues.length > 1 ? "s" : ""}: ${i.issues[0].message}` : "None"}
                </td>
                <td className="px-4 py-3"><StatusChip s={i.status} /></td>
                <td className="px-4 py-3 text-right">
                  <Button size="sm" variant="secondary" className="w-auto rounded-full" text={i.status === "created" ? "View" : "Open"} disabledTooltip={i.status === "extracting" ? "Still reading" : undefined} onClick={() => nav({ item: i.id })} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!shown.length && (
          <EmptyState icon={Inbox} title={items.length ? "Nothing with this status" : busy ? "Leases appear here as they're read" : "No leases in this batch"} className="py-12" />
        )}
      </div>

      {b.kind === "sheet" && <FixGrid b={b} block={block} />}
    </div>
  );
}

/** Inline fix grid: one row per item with issues, one column per field with an issue. Edit a cell to PATCH and re-validate that item. */
function FixGrid({ b, block }: { b: IntakeBatch; block?: string }) {
  const patch = usePatchItem(b.code);
  const rows = (b.items ?? []).filter((i) => i.issues.length && i.status !== "created");
  const cols = [...new Set(rows.flatMap((i) => i.issues.map((x) => x.field)))].filter((f) => !f.includes("[") && !f.includes("."));
  if (!rows.length) return null;
  const save = (i: IntakeItem, f: string, val: string) => {
    if ((i.fields[f]?.value ?? "") === val) return;
    patch.mutate({ id: i.id, fields: { [f]: val.trim() || null } }, { onError: (e) => toast.error(e.message) });
  };
  return (
    <section className="flex flex-col gap-3">
      <h2 className="flex items-center gap-2 font-display text-sm font-medium tracking-[-0.01em] text-content-emphasis">
        <AlertTriangle className="size-4 text-content-warning" /> Fix issues ({rows.length})
      </h2>
      <div className={cn(card, "max-h-[28rem] overflow-auto")}>
        <table className="w-full text-sm">
          <caption className="sr-only">Rows with issues; edit a cell to fix it</caption>
          <thead className="sticky top-0 z-10 bg-bg-default text-left text-xs text-content-subtle">
            <tr className="border-b border-border-subtle">
              <th scope="col" className="px-4 py-2 font-medium">Reference</th>
              {cols.map((c) => <th key={c} scope="col" className="min-w-40 px-2 py-2 font-medium">{c.replaceAll("_", " ")}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((i) => (
              <tr key={i.id} className="border-t border-border-subtle align-top">
                <th scope="row" className="px-4 py-2 text-left font-mono text-xs font-normal text-content-emphasis">{i.ref || i.name}</th>
                {cols.map((c) => {
                  const iss = i.issues.find((x) => x.field === c);
                  return (
                    <td key={c} className="px-2 py-1.5">
                      <Input
                        key={i.fields[c]?.value ?? ""}
                        aria-label={`${c} for ${i.ref || i.name}`}
                        defaultValue={i.fields[c]?.value ?? ""}
                        disabled={!!block}
                        title={iss?.message}
                        className={cn("h-8 text-xs", iss?.level === "error" && "ring-2 ring-red-400", iss?.level === "warning" && "ring-2 ring-amber-300")}
                        onBlur={(e) => save(i, c, e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                      />
                      {iss && <p className={cn("mt-1 text-[11px]", iss.level === "error" ? "text-content-error" : "text-content-warning")}>{iss.message}</p>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
