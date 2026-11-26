"use client";

import { useState, type CSSProperties } from "react";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";
import { Banner } from "@/components/blocks/dashboard/banner";
import { CardSelector } from "@/components/composed/card-selector";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Sheet } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { moneyFromDecimal as money } from "@/lib/format";
import { pctToRatio, useAddEvent, usePreviewEvent, type EventIn, type EventPreview, type LeaseDetail as Lease } from "@/lib/leases/register";
import { reviewersOf, useLeasesSetup } from "@/lib/leases/setup";
import { Field } from "./lease-ui";

const LABEL: Record<string, string> = { rou_cost: "ROU asset", rou_accdep: "Accumulated depreciation", lease_liability: "Lease liability", cash_payable: "Cash", modification_gain_loss: "Modification gain / loss" };

const EVENTS: [string, string, string][] = [
  [
    "index",
    "Index / rent change",
    "New payment from a date; original rate kept (IFRS 16.42(b))",
  ],
  ["term", "Term change", "Extension or shortening; revised rate"],
  [
    "modification",
    "Modification",
    "Scope decrease and/or new payment; revised rate",
  ],
  ["termination", "Termination", "Early end; derecognise, optional penalty"],
];
type Preview = { liabBefore: string; liabAfter: string; rouBefore: string; rouAfter: string; gainLoss: string; journals: string[] };
const fromEngine = (p: EventPreview): Preview => {
  const g = (p.segment ?? {}) as Record<string, string>;
  return {
    liabBefore: g.liabBefore, liabAfter: g.L0, rouBefore: g.rouBefore, rouAfter: g.R0, gainLoss: g.gainLoss,
    journals: p.journals.map((j) => {
      const r = j as { account: string; debit: string; credit: string };
      return Number(r.debit) ? `Dr ${LABEL[r.account] ?? r.account} ${money(r.debit)}` : `Cr ${LABEL[r.account] ?? r.account} ${money(r.credit)}`;
    }),
  };
};
const diff = (a: string, b: string) => ((Math.round(Number(a) * 100) - Math.round(Number(b) * 100)) / 100).toFixed(2);
/** LB-05 add event: previews the remeasurement (liability, ROU, journals); submitting sends it for approval. */
export function AddEvent({
  lease,
  currency,
  onSubmitted,
}: {
  lease: Lease;
  currency: string;
  onSubmitted: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState("index");
  const [eff, setEff] = useState(""),
    [amount, setAmount] = useState(""),
    [end, setEnd] = useState(""),
    [scope, setScope] = useState(""),
    [penalty, setPenalty] = useState(""),
    [rate, setRate] = useState(""),
    [reason, setReason] = useState("");
  const reviewers = reviewersOf(useLeasesSetup().data);
  const [picked, setApprover] = useState("");
  const approver = picked || reviewers[0]?.id || "";
  const previewM = usePreviewEvent(lease.id), addM = useAddEvent(lease.id);
  const [preview, setPreview] = useState<Preview | null>(null);
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(eff) && reason.trim().length >= 5;
  const reset =
    <T,>(f: (v: T) => void) =>
    (v: T) => {
      f(v);
      setPreview(null);
    };

  const body = (): EventIn => ({
    rev: lease.rev,
    event: kind as EventIn["event"],
    effectiveDate: eff,
    reason: reason.trim(),
    ...(amount && (kind === "index" || kind === "modification") && { newAmount: amount.trim() }),
    ...(end && kind === "term" && { newEndDate: end }),
    ...(scope && kind === "modification" && { scopeDecrease: pctToRatio(scope) }),
    ...(penalty && kind === "termination" && { terminationPenalty: penalty.trim() }),
    ...(rate && (kind === "term" || kind === "modification") && { rate: { value: pctToRatio(rate), source: "override", reason: reason.trim() } }),
  });
  const doPreview = () =>
    previewM.mutate(body(), {
      onSuccess: (p) => (p.ok && p.segment ? setPreview(fromEngine(p)) : toast.error("The engine couldn't preview this event. Check the dates and amounts.")),
      onError: (e) => toast.error(e.message),
    });
  const submit = () => {
    const to = reviewers.find((m) => m.id === approver) ?? reviewers[0];
    if (!to) {
      toast.error("There's no reviewer to send this to.");
      return;
    }
    addM.mutate(
      { ...body(), approverId: to.id },
      {
        onSuccess: () => {
          toast.success("Event submitted for approval", { description: `${to.name} has been notified.` });
          setOpen(false);
          setPreview(null);
          onSubmitted();
        },
        onError: (e) => toast.error(e.message),
      },
    );
  };

  return (
    <>
      <Button
        className="w-auto"
        icon={<Plus className="size-4" />}
        text="Add event"
        onClick={() => setOpen(true)}
      />
      <Sheet
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          if (!o) setPreview(null);
        }}
        contentProps={{ style: { "--sheet-width": "640px" } as CSSProperties }}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-start justify-between gap-4 border-b border-border-subtle p-5">
            <div>
              <Sheet.Title>Add event</Sheet.Title>
              <Sheet.Description>{lease.name}</Sheet.Description>
            </div>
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
          <div className="flex flex-1 flex-col gap-5 p-5">
            <CardSelector
              value={kind}
              onChange={reset(setKind)}
              options={EVENTS.map(([key, label, description]) => ({
                key,
                label,
                description,
              }))}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Effective date"
                id="ev-eff"
                help="Must fall in an open period"
              >
                <Input
                  id="ev-eff"
                  type="date"
                  value={eff}
                  onChange={(e) => reset(setEff)(e.target.value)}
                />
              </Field>
              {(kind === "index" || kind === "modification") && (
                <Field label={`New payment · ${currency}`} id="ev-amt">
                  <Input
                    id="ev-amt"
                    inputMode="decimal"
                    value={amount}
                    onChange={(e) => reset(setAmount)(e.target.value)}
                  />
                </Field>
              )}
              {kind === "term" && (
                <Field label="New end date" id="ev-end">
                  <Input
                    id="ev-end"
                    type="date"
                    value={end}
                    onChange={(e) => reset(setEnd)(e.target.value)}
                  />
                </Field>
              )}
              {kind === "modification" && (
                <Field label="Scope decrease (%)" id="ev-scope">
                  <Input
                    id="ev-scope"
                    inputMode="decimal"
                    value={scope}
                    onChange={(e) => reset(setScope)(e.target.value)}
                  />
                </Field>
              )}
              {kind === "termination" && (
                <Field label={`Termination penalty · ${currency}`} id="ev-pen">
                  <Input
                    id="ev-pen"
                    inputMode="decimal"
                    value={penalty}
                    onChange={(e) => reset(setPenalty)(e.target.value)}
                  />
                </Field>
              )}
              {(kind === "term" || kind === "modification") && (
                <Field
                  label="Revised rate (%)"
                  id="ev-rate"
                  help="Blank keeps the current rate"
                >
                  <Input
                    id="ev-rate"
                    inputMode="decimal"
                    value={rate}
                    onChange={(e) => reset(setRate)(e.target.value)}
                  />
                </Field>
              )}
              <Field label="Approver" id="ev-appr">
                <Select
                  id="ev-appr"
                  value={approver}
                  onChange={(e) => setApprover(e.target.value)}
                >
                  {reviewers.length ? (
                    reviewers.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))
                  ) : (
                    <option value="">No reviewer available</option>
                  )}
                </Select>
              </Field>
            </div>
            <Field label="Reason" id="ev-reason" help="At least 5 characters">
              <Textarea
                id="ev-reason"
                value={reason}
                maxLength={500}
                onChange={(e) => reset(setReason)(e.target.value)}
              />
            </Field>
            {preview ? (
              <section className="flex flex-col gap-2 rounded-xl border border-brand-200 bg-brand-50/50 p-4 text-sm tabular-nums">
                <p className="font-medium text-content-emphasis">
                  Remeasurement on {eff}
                </p>
                <p className="text-content-default">
                  Liability before {money(preview.liabBefore)} to{" "}
                  <span className="text-content-emphasis">
                    {money(preview.liabAfter)}
                  </span>{" "}
                  · change {money(diff(preview.liabAfter, preview.liabBefore))}
                </p>
                <p className="text-content-default">
                  ROU before {money(preview.rouBefore)} to{" "}
                  <span className="text-content-emphasis">
                    {money(preview.rouAfter)}
                  </span>
                  {Number(preview.gainLoss)
                    ? ` · gain/loss ${money(preview.gainLoss)}`
                    : ""}
                </p>
                <ul className="flex flex-col gap-1 rounded-lg bg-bg-default px-3 py-2 font-mono text-xs text-content-default">
                  {preview.journals.map((j, i) => (
                    <li key={i}>{j}</li>
                  ))}
                </ul>
                <p className="text-xs text-content-subtle">
                  Preview by the engine. Nothing changes until approved.
                </p>
              </section>
            ) : (
              <Banner
                variant="info"
                title="Preview the impact to see the remeasurement and journals before submitting."
              />
            )}
          </div>
          <div className="flex justify-end gap-2 border-t border-border-subtle p-5">
            <Button
              variant="outline"
              className="w-auto"
              text="Cancel"
              onClick={() => setOpen(false)}
            />
            <Button
              variant="secondary"
              className="w-auto"
              text="Preview impact"
              disabledTooltip={
                !valid ? "Add the effective date and a reason" : undefined
              }
              loading={previewM.isPending}
              onClick={doPreview}
            />
            <Button
              className="w-auto"
              text="Submit for approval"
              disabledTooltip={
                !preview ? "Preview the impact first" : undefined
              }
              loading={addM.isPending}
              onClick={submit}
            />
          </div>
        </div>
      </Sheet>
    </>
  );
}
