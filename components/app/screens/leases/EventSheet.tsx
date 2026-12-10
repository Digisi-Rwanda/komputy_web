"use client";
// Lease events (modify, extend, index, terminate): the engine previews the remeasurement, then the event goes to an approver as a new version.
import { useState } from "react";
import { Button } from "@/components/app/atoms/Button";
import { DateField, Field, Input, Select, Textarea } from "@/components/app/atoms/Field";
import { Sheet } from "@/components/app/molecules/Overlays";
import { toast } from "@/components/app/molecules/Toast";
import { num, pctToRatio, type EventIn, type EventKind, type EventPreview } from "@/lib/app/adapters/leases";
import { errText, reviewersOf, useAddEvent, useLeasesSetup, usePreviewEvent } from "@/lib/hooks/leases";
import { accountLabel, fmt } from "./parts";

export const EVENT_KINDS: { kind: EventKind; title: string; body: string }[] = [
  { kind: "modification", title: "Rent or space changed", body: "You agreed a new rent or gave up part of the space. We work out the effect and show it before you send it." },
  { kind: "term", title: "Lease extended or shortened", body: "The lease now ends on a different date. We show the effect first." },
  { kind: "index", title: "Inflation (CPI) update", body: "The rent went up or down in line with an index, as the contract allows. Keeps the original discount rate." },
  { kind: "termination", title: "Lease ended early", body: "You are leaving before the end date. We show any gain or loss before you confirm." },
];

type Seg = Record<string, string | undefined>;
export function EventSheet({ lease, kind, onClose }: { lease: { id: string; code: string; rev: number; currency: string }; kind: EventKind | null; onClose: () => void }) {
  const [eff, setEff] = useState(""), [amount, setAmount] = useState(""), [end, setEnd] = useState(""), [scope, setScope] = useState(""), [penalty, setPenalty] = useState(""), [rate, setRate] = useState(""), [reason, setReason] = useState("");
  const [preview, setPreview] = useState<EventPreview | null>(null);
  const [picked, setPicked] = useState("");
  const reviewers = reviewersOf(useLeasesSetup().data);
  const approver = picked || reviewers[0]?.id || "";
  const previewM = usePreviewEvent(lease.id), addM = useAddEvent(lease.id);
  const k = kind ?? "modification";
  const meta = EVENT_KINDS.find((e) => e.kind === k)!;
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(eff) && reason.trim().length >= 5 && (k !== "term" || !!end) && (k !== "index" || !!amount.trim());
  const set = (f: (v: string) => void) => (v: string) => { f(v); setPreview(null); };
  const body = (): EventIn => ({
    rev: lease.rev, event: k, effectiveDate: eff, reason: reason.trim(),
    ...(amount.trim() && (k === "index" || k === "modification") && { newAmount: amount.replace(/,/g, "").trim() }),
    ...(end && k === "term" && { newEndDate: end }),
    ...(scope.trim() && k === "modification" && { scopeDecrease: pctToRatio(scope) }),
    ...(penalty.trim() && k === "termination" && { terminationPenalty: penalty.replace(/,/g, "").trim() }),
    ...(rate.trim() && (k === "term" || k === "modification") && { rate: { value: pctToRatio(rate), source: "override", reason: reason.trim() } }),
  });
  const close = () => { setPreview(null); onClose(); };
  const g = (preview?.segment ?? {}) as Seg;
  const rows: [string, string | undefined, string | undefined][] = [["What you owe", g.liabBefore, g.L0], ["Right-of-use asset", g.rouBefore, g.R0]];

  return (
    <Sheet open={!!kind} onOpenChange={(o) => !o && close()} title={`${meta.title} · ${lease.code}`} description={meta.body} width={520}
      footer={
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button onClick={close}>Cancel</Button>
          {!preview?.ok
            ? <Button variant="primary" loading={previewM.isPending} disabledReason={valid ? undefined : "Fill the effective date, reason (5+ characters) and required fields"}
                onClick={() => previewM.mutate(body(), { onSuccess: (p) => (p.ok && p.segment ? setPreview(p) : toast("The engine couldn’t preview this event. Check the dates and amounts.")), onError: (e) => toast(errText(e)) })}>Preview</Button>
            : <Button variant={k === "termination" ? "danger" : "primary"} loading={addM.isPending} disabledReason={approver ? undefined : "No reviewer available"}
                onClick={() => addM.mutate({ ...body(), approverId: approver }, { onSuccess: () => { toast(`${meta.title} on ${lease.code} sent for approval`); close(); }, onError: (e) => toast(errText(e)) })}>Submit for approval</Button>}
        </div>
      }>
      <div className="grid gap-4">
        <Field label="From which date? *"><DateField value={eff} onValueChange={set(setEff)} /></Field>
        {k === "term" && <Field label="New end date *"><DateField value={end} onValueChange={set(setEnd)} /></Field>}
        {(k === "index" || k === "modification") && <Field label={`New rent per payment (${lease.currency})${k === "index" ? " *" : ""}`}><Input inputMode="decimal" value={amount} onChange={(e) => set(setAmount)(e.target.value)} /></Field>}
        {k === "modification" && <Field label="Space given up (%)" hint="For example 25 if you gave back a quarter of the floor. Leave empty if none"><Input inputMode="decimal" value={scope} onChange={(e) => set(setScope)(e.target.value)} /></Field>}
        {(k === "term" || k === "modification") && <Field label="New discount rate (% per year)" hint="Leave empty and we use the company rate"><Input inputMode="decimal" value={rate} onChange={(e) => set(setRate)(e.target.value)} /></Field>}
        {k === "termination" && <Field label={`Penalty paid for leaving early (${lease.currency})`}><Input inputMode="decimal" value={penalty} onChange={(e) => set(setPenalty)(e.target.value)} /></Field>}
        <Field label="What happened? *" hint="A short note, e.g. “Addendum signed 3 March”. Shown to the approver"><Textarea rows={3} maxLength={2000} value={reason} onChange={(e) => set(setReason)(e.target.value)} /></Field>
        <Field label="Who approves it?">
          <Select value={approver} onChange={(e) => setPicked(e.target.value)}>{reviewers.length ? reviewers.map((m) => <option key={m.id} value={m.id}>{m.name} · {m.role}</option>) : <option value="">No reviewer available</option>}</Select>
        </Field>
        {preview?.ok && (
          <div aria-live="polite" className="border border-line bg-wash/40 p-4">
            <p className="font-mono text-[0.7rem] tracking-[0.06em] uppercase">Effect of this change</p>
            <dl className="mt-2 divide-y divide-line font-mono text-sm">
              {rows.map(([l, a, b]) => <div key={l} className="flex justify-between gap-3 py-1.5"><dt className="font-ui">{l}</dt><dd className="tabular-nums">{fmt(a == null ? null : num(a))} → {fmt(b == null ? null : num(b))}</dd></div>)}
              {g.gainLoss != null && <div className="flex justify-between py-1.5"><dt className="font-ui">Gain / (loss) in profit and loss</dt><dd className="tabular-nums">{fmt(num(g.gainLoss))}</dd></div>}
            </dl>
            {preview.journals.length > 0 && (
              <ul className="mt-2 grid gap-0.5 font-mono text-xs text-body">
                {preview.journals.map((j, i) => { const r = j as { account: string; debit: string; credit: string }; return <li key={i}>{num(r.debit) ? `Dr ${accountLabel(r.account)} ${fmt(num(r.debit))}` : `Cr ${accountLabel(r.account)} ${fmt(num(r.credit))}`}</li>; })}
              </ul>
            )}
          </div>
        )}
      </div>
    </Sheet>
  );
}
