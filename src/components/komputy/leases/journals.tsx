"use client";

import { useState } from "react";
import { CheckCircle2, Download } from "lucide-react";
import { toast } from "sonner";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { showCode } from "@/lib/code";
import { moneyFromDecimal as money } from "@/lib/format";
import { exportBatch, useBatch, useBatches, usePostBatch } from "@/lib/leases/journals";
import { openUrl } from "@/lib/leases/reports";
import { cn } from "@/lib/utils";
import type { Tone } from "@/types/ui";
import { DataGrid, Field, QueryState } from "./lease-ui";

const TONE: Record<string, [Tone, string]> = {
  draft: ["neutral", "Draft · awaiting approval"],
  approved: ["info", "Approved · not posted"],
  exported: ["info", "Exported · not posted"],
  posted: ["positive", "Posted"],
  reversal: ["warning", "Reversal"],
  reversed: ["neutral", "Reversed"],
};
/** A reversal batch is stored as status "posted", type "reversal". */
const tone = (b: { status: string; type: string }) => TONE[b.type === "reversal" ? "reversal" : b.status] ?? (["neutral", b.status] as [Tone, string]);
const cents = (s: string) => Math.round(Number(s) * 100);

/** LC-04 journals: batch list, balanced batch detail, export, "Mark as posted" with ERP reference. */
export function Journals() {
  const list = useBatches(), postBatch = usePostBatch();
  const batches = list.data ?? [];
  const [picked, setSel] = useState("");
  const sel = picked || batches[0]?.code || "";
  const detail = useBatch(sel || undefined);
  const [erp, setErp] = useState(""),
    [ok, setOk] = useState(false),
    [open, setOpen] = useState(false);
  if (list.isPending || list.isError) return <QueryState q={list}>{null}</QueryState>;
  const b = batches.find((x) => x.code === sel);
  if (!b)
    return (
      <p className="rounded-xl border border-border-subtle p-6 text-sm text-content-subtle">
        No journal batches yet. Batches are generated during the month end
        close.
      </p>
    );
  const accounts = detail.data?.accounts ?? [];
  // Integer cents so the balance check is exact.
  const dr = accounts.reduce((s, r) => s + cents(r.debit), 0),
    cr = accounts.reduce((s, r) => s + cents(r.credit), 0),
    balanced = dr === cr;
  const post = () =>
    postBatch.mutate(
      { code: sel, erpRef: erp.trim() },
      {
        onSuccess: () => {
          toast.success(`${showCode(sel)} marked as posted · ${erp.trim()}`);
          setErp("");
          setOk(false);
          setOpen(false);
        },
        onError: (e) => toast.error(e.message),
      },
    );
  return (
    <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
      <ul className="flex h-fit flex-col divide-y divide-border-subtle overflow-hidden rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5">
        {batches.map((x) => (
          <li key={x.code}>
            <button
              type="button"
              aria-current={x.code === sel}
              onClick={() => setSel(x.code)}
              className={cn(
                "flex w-full flex-col gap-1 px-4 py-3 text-left",
                x.code === sel ? "bg-brand-50" : "hover:bg-bg-muted",
              )}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-content-emphasis">
                  {showCode(x.code)}
                </span>
                <ToneBadge tone={tone(x)[0]}>
                  {tone(x)[1]}
                </ToneBadge>
              </span>
              <span className="text-xs text-content-subtle">
                {x.period} · {x.lines.toLocaleString()} lines · {money(x.total)}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <section className="flex flex-col gap-4 rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5 p-5">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-mono text-base font-display font-medium tracking-[-0.01em] text-content-emphasis">
            {showCode(b.code)}
          </h2>
          <ToneBadge tone={tone(b)[0]}>{tone(b)[1]}</ToneBadge>
          {b.erpRef && (
            <span className="text-xs text-content-subtle">ERP {b.erpRef}</span>
          )}
          <span className="ml-auto flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="secondary"
              className="w-auto"
              icon={<Download className="size-4" />}
              text="Export for ERP (CSV)"
              disabledTooltip={b.status === "draft" ? "Approve the batch before exporting" : undefined}
              onClick={() => openUrl(exportBatch(b.code)).catch((e: Error) => toast.error(e.message))}
            />
            {(b.status === "approved" || b.status === "exported") && (
              <Button
                size="sm"
                className="w-auto"
                text="Mark as posted"
                onClick={() => setOpen(true)}
              />
            )}
          </span>
        </div>
        <QueryState q={detail} className="h-40">
        <DataGrid
          caption={`Batch ${b.code} by account`}
          head={["Account", "Name", "Debit", "Credit"]}
          right={[2, 3]}
          rows={accounts.map((a) => [
            <span key="a" className="font-mono text-xs">
              {a.glAccount || a.account}
            </span>,
            a.label,
            cents(a.debit) ? money(a.debit) : "",
            cents(a.credit) ? money(a.credit) : "",
          ])}
          foot={["Total", "", money((dr / 100).toFixed(2)), money((cr / 100).toFixed(2))]}
        />
        </QueryState>
        <p
          className={cn(
            "flex items-center gap-2 text-sm",
            balanced ? "text-content-success" : "text-content-error",
          )}
        >
          <CheckCircle2 className="size-4" />
          {balanced
            ? "Balanced · debits equal credits"
            : `Out of balance by ${money(((dr - cr) / 100).toFixed(2))}`}
        </p>
      </section>
      <Modal
        open={open}
        onOpenChange={setOpen}
        title={`Mark ${showCode(b.code)} as posted?`}
        showTitle
      >
        <div className="flex flex-col gap-4 p-6">
          <p className="text-sm text-content-subtle">
            Record the ERP document number so auditors can trace it.
          </p>
          <Field label="ERP document number" id="jn-erp">
            <Input
              id="jn-erp"
              value={erp}
              onChange={(e) => setErp(e.target.value)}
              placeholder="SAP 5100004530"
            />
          </Field>
          <label className="flex items-center gap-2 text-sm text-content-default">
            <Checkbox checked={ok} onCheckedChange={(v) => setOk(v === true)} />
            I confirm this batch was posted in the ERP
          </label>
          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              className="w-auto"
              text="Cancel"
              onClick={() => setOpen(false)}
            />
            <Button
              className="w-auto"
              text="Mark as posted"
              disabledTooltip={
                !erp.trim()
                  ? "Enter the ERP document number"
                  : !ok
                    ? "Confirm the batch was posted"
                    : undefined
              }
              loading={postBatch.isPending}
              onClick={post}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
