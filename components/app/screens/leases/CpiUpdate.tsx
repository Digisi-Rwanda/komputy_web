"use client";
// Inflation (CPI) update for many leases in one go: one date, the new index value (or a percentage), the new rent per lease
// worked out and editable, then each lease goes to one reviewer. On the balance sheet it is remeasured at its original rate;
// an expensed lease only changes its expense.
import { useMemo, useState } from "react";
import { Button } from "@/components/app/atoms/Button";
import { Checkbox, DateField, Field, Input, Select, Textarea } from "@/components/app/atoms/Field";
import { ProgressBar } from "@/components/app/atoms/Misc";
import { Banner } from "@/components/app/molecules/Cards";
import { Modal } from "@/components/app/molecules/Overlays";
import { toast } from "@/components/app/molecules/Toast";
import { cn } from "@/lib/cn";
import { dateLabel } from "@/lib/app/adapters/leases";
import { change, proposed, rentOn } from "@/lib/app/cpi";
import { errText, reviewersOf, useCpiLeases, useCpiUpdate, useLeasesSetup } from "@/lib/hooks/leases";
import { NUM, TD, TH, fmt } from "./parts";

const ISO = /^\d{4}-\d{2}-\d{2}$/;

export function CpiUpdate({ open, onClose }: { open: boolean; onClose: () => void }) {
  const q = useCpiLeases(open);
  const all = useMemo(() => [...(q.data ?? [])].sort((a, b) => Number(b.linked) - Number(a.linked) || a.code.localeCompare(b.code)), [q.data]);
  const indexes = useMemo(() => [...new Set(all.filter((l) => l.linked && l.indexName && l.indexBase).map((l) => l.indexName!))], [all]);
  const [eff, setEff] = useState(""), [pct, setPct] = useState(""), [index, setIndex] = useState<Record<string, string>>({});
  const [picked, setPicked] = useState<Record<string, boolean>>({}), [typed, setTyped] = useState<Record<string, string>>({});
  const [reason, setReason] = useState(""), [who, setWho] = useState("");
  const [done, setDone] = useState<number | null>(null);
  const [failed, setFailed] = useState<{ code: string; message: string }[]>([]);
  const reviewers = reviewersOf(useLeasesSetup().data);
  const approver = who || reviewers[0]?.id || "";
  const send = useCpiUpdate();

  const on = ISO.test(eff) ? eff : new Date().toISOString().slice(0, 10);
  const rows = all.map((l) => {
    const now = rentOn(l, on), auto = proposed(l, on, index, pct);
    const next = typed[l.id] ?? auto ?? "";
    const late = !!eff && !!l.lastUpdate && l.lastUpdate >= eff;
    const blocked = l.pending ? "A change is already waiting for approval" : late ? `Already updated from ${dateLabel(l.lastUpdate!)}` : null;
    return { l, now, next, blocked, on: !blocked && (picked[l.id] ?? l.linked) };
  });
  const chosen = rows.filter((r) => r.on);
  const missing = chosen.filter((r) => !(Number(r.next) > 0));
  const defaultReason = `Inflation (CPI) update${indexes.length && indexes.some((n) => index[n]) ? `: ${indexes.filter((n) => index[n]).map((n) => `${n} ${index[n]}`).join(", ")}` : pct ? ` of ${pct}%` : ""}${ISO.test(eff) ? ` from ${dateLabel(eff)}` : ""}`;
  const why = !ISO.test(eff) ? "Choose the date the new rents apply from" : !chosen.length ? "Tick at least one lease" : missing.length ? `Enter the new rent for ${missing[0].l.code}` : !approver ? "No reviewer available" : undefined;

  const submit = () => send.mutate(
    {
      effectiveDate: eff, reason: (reason.trim() || defaultReason).slice(0, 2000), approverId: approver,
      items: chosen.map((r) => ({ id: r.l.id, rev: r.l.rev, newAmount: Number(r.next).toFixed(2) })), onProgress: setDone,
    },
    {
      onSuccess: (r) => {
        const code = new Map(all.map((l) => [l.id, l.code]));
        setFailed(r.failed.map((f) => ({ code: code.get(f.id) ?? f.id, message: f.message })));
        toast(`${r.submitted.length} lease${r.submitted.length === 1 ? "" : "s"} sent for approval${r.failed.length ? `, ${r.failed.length} not` : ""}`);
        setDone(null);
        if (!r.failed.length) onClose();
      },
      onError: (e) => { setDone(null); toast(errText(e)); },
    },
  );

  return (
    <Modal open={open} onOpenChange={(o) => !o && !send.isPending && onClose()} width={980} title="Inflation (CPI) update"
      description="Give the date and the new index value (or the inflation %). We work out each lease’s new rent; check it, then send them all for approval. Leases on your balance sheet keep their original discount rate; for expensed leases only the expense changes.">
      {q.isLoading ? <p className="font-ui text-sm text-body">Loading leases…</p> : !all.length ? <p className="font-ui text-sm text-body">There are no active leases to update.</p> : <>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="New rents apply from *"><DateField value={eff} onValueChange={setEff} /></Field>
          {indexes.map((n) => <Field key={n} label={`${n}: new index value`} hint="We scale each lease from the index on its contract">
            <Input inputMode="decimal" value={index[n] ?? ""} onChange={(e) => setIndex((x) => ({ ...x, [n]: e.target.value }))} />
          </Field>)}
          <Field label={indexes.length ? "Other leases: inflation %" : "Inflation for the period (%)"} hint="Applied to today’s rent">
            <Input inputMode="decimal" value={pct} onChange={(e) => setPct(e.target.value)} />
          </Field>
        </div>
        <div className="-mx-5 mt-4 max-h-[45vh] overflow-auto border-y border-line">
          <table className="w-full min-w-[760px] font-ui text-sm">
            <caption className="sr-only">Leases and their new rent</caption>
            <thead className="sticky top-0 bg-white"><tr>
              <th className={TH}><span className="sr-only">Include</span></th><th className={TH}>Lease</th><th className={TH}>Linked to</th>
              <th className={cn(TH, "text-right")}>Rent now</th><th className={cn(TH, "text-right")}>New rent</th><th className={cn(TH, "text-right")}>Change</th>
            </tr></thead>
            <tbody>{rows.map(({ l, now, next, blocked, on: ticked }) => (
              <tr key={l.id} className={cn(blocked && "opacity-60")}>
                <td className={TD}><Checkbox aria-label={`Include ${l.code}`} checked={ticked} disabled={!!blocked} onChange={(e) => setPicked((x) => ({ ...x, [l.id]: e.target.checked }))} /></td>
                <td className={cn(TD, "max-w-72 truncate")} title={`${l.name} · ${l.counterparty}`}><span className="font-mono text-xs">{l.code}</span> {l.name}
                  <span className="block text-xs text-subtle">{blocked ?? `${l.counterparty}${l.frequency ? ` · ${l.frequency}` : ""}`}</span></td>
                <td className={cn(TD, "text-body")}>{l.linked ? `${l.indexName ?? "an index"}${l.indexBase ? ` (base ${l.indexBase})` : ""}` : <span className="text-subtle">not recorded</span>}</td>
                <td className={cn(TD, NUM)}>{now ? `${l.currency} ${fmt(Number(now))}` : "-"}</td>
                <td className={cn(TD, "w-36")}><Input aria-label={`New rent for ${l.code}`} inputMode="decimal" className="text-right" disabled={!!blocked} value={next}
                  onChange={(e) => { setTyped((x) => ({ ...x, [l.id]: e.target.value })); setPicked((x) => ({ ...x, [l.id]: true })); }} /></td>
                <td className={cn(TD, NUM, "text-body")}>{change(now, next)}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-[2fr_1fr]">
          <Field label="Note to the approver"><Textarea rows={2} maxLength={2000} placeholder={defaultReason} value={reason} onChange={(e) => setReason(e.target.value)} /></Field>
          <Field label="Who approves them?"><Select value={approver} onChange={(e) => setWho(e.target.value)}>{reviewers.length ? reviewers.map((m) => <option key={m.id} value={m.id}>{m.name} · {m.role}</option>) : <option value="">No reviewer available</option>}</Select></Field>
        </div>
        {failed.length > 0 && <Banner tone="danger" className="mt-3">Not sent: {failed.map((f) => `${f.code} (${f.message})`).join("; ")}</Banner>}
        {done != null && <ProgressBar value={(done / Math.max(chosen.length, 1)) * 100} label="Sending" className="mt-3" />}
        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="font-ui text-sm text-body">{chosen.length} of {rows.length} lease{rows.length === 1 ? "" : "s"} ticked</p>
          <span className="flex gap-2">
            <Button variant="ghost" onClick={onClose} disabled={send.isPending}>Cancel</Button>
            <Button variant="primary" loading={send.isPending} disabledReason={why} onClick={submit}>Send {chosen.length || ""} for approval</Button>
          </span>
        </div>
      </>}
    </Modal>
  );
}
