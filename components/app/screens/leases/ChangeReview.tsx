"use client";
// An uploaded amendment, renewal, rent review or exit agreement: which lease it changes, what changes and from when, in
// plain words. Sending it records the change on that lease for approval, exactly like a change made on the lease page.
import { useState } from "react";
import { Button } from "@/components/app/atoms/Button";
import { DateField, Field, Input, Select, Textarea } from "@/components/app/atoms/Field";
import { Banner } from "@/components/app/molecules/Cards";
import { Modal } from "@/components/app/molecules/Overlays";
import { toast } from "@/components/app/molecules/Toast";
import { dateLabel, type IntakeItem, type IntakeValue } from "@/lib/app/adapters/leases";
import { errText, reviewersOf, useItemDraft, useLeasesSetup, usePatchIntakeItem, useRegister } from "@/lib/hooks/leases";
import { EVENT_KINDS } from "./EventSheet";

type Kind = "modification" | "term" | "termination" | "index";
const KEYS = ["change_kind", "effective_date", "new_rent", "new_end_date", "space_reduction_pct", "termination_penalty", "change_summary"] as const;
type Form = Record<(typeof KEYS)[number], string>;

const money = (s: string) => (s && Number.isFinite(Number(s)) ? Number(s).toLocaleString("en-US", { maximumFractionDigits: 2 }) : s);
const day = (s: string) => (/^\d{4}-\d{2}-\d{2}$/.test(s) ? dateLabel(s) : s);

/** The change in one sentence, the way the reviewer will read it. */
export function changeSentence(f: Partial<Form>): string {
  const from = f.effective_date ? `From ${day(f.effective_date)}` : "From a date still to confirm";
  switch (f.change_kind as Kind | undefined) {
    case "termination": return `The lease ends early on ${f.effective_date ? day(f.effective_date) : "a date still to confirm"}${f.termination_penalty ? `, with an exit payment of ${money(f.termination_penalty)}` : ""}.`;
    case "index": return `${from}, the rent becomes ${f.new_rent ? money(f.new_rent) : "a new amount"} per payment after the inflation (CPI) update.`;
    case "term": return `${from}, the lease now ends on ${f.new_end_date ? day(f.new_end_date) : "a date still to confirm"}${f.new_rent ? `, and the rent becomes ${money(f.new_rent)} per payment` : ""}.`;
    case "modification": {
      const parts = [f.new_rent && `the rent becomes ${money(f.new_rent)} per payment`, f.new_end_date && `the lease ends on ${day(f.new_end_date)}`, f.space_reduction_pct && `${f.space_reduction_pct}% of the space is given up`].filter(Boolean);
      return parts.length ? `${from}, ${parts.join(", ")}.` : `${from}, the lease changes.`;
    }
    default: return "Choose the type of change.";
  }
}

export function ChangeReview({ code, it, leaseLabel, onClose }: { code: string; it: IntakeItem; leaseLabel?: string | null; onClose: () => void }) {
  const v = (k: string) => it.fields[k]?.value ?? "";
  const [form, setForm] = useState<Form>(() => Object.fromEntries(KEYS.map((k) => [k, v(k)])) as Form);
  const [leaseId, setLeaseId] = useState(it.target?.id ?? "");
  const [picked, setPicked] = useState("");
  const reviewers = reviewersOf(useLeasesSetup().data);
  const approver = picked || reviewers[0]?.id || "";
  const leases = useRegister({ view: "active", pageSize: 500 }).data?.raw ?? [];
  const patch = usePatchIntakeItem(code), send = useItemDraft(code);
  const set = (k: keyof Form) => (x: string) => setForm((f) => ({ ...f, [k]: x }));
  const kind = form.change_kind as Kind | "";
  const edited = KEYS.filter((k) => form[k] !== v(k));
  const moved = !!leaseId && leaseId !== it.target?.id;
  const errors = it.issues.filter((i) => i.level === "error"), hints = it.issues.filter((i) => i.level !== "error");
  const busy = patch.isPending || send.isPending;
  const done = it.status === "created" || it.status === "waiting";
  // its lease isn't approved yet (new in this upload, or a draft): sending holds it until the lease is approved
  const waits = !done && !(leaseId && leaseId !== it.target?.id) && it.issues.some((i) => i.code === "waits");

  const save = () => patch.mutateAsync({ id: it.id, ...(edited.length && { fields: Object.fromEntries(edited.map((k) => [k, form[k] || null])) }), ...(moved && { leaseId }) });
  const submit = async () => {
    try {
      if (edited.length || moved) {
        const r = await save();
        const errs = r.issues.filter((i) => i.level === "error");
        if (errs.length) return toast(errs[0].message);
      }
      const r = await send.mutateAsync({ id: it.id, approverId: approver });
      toast(r.waiting ? `Held until ${it.target?.code ?? "the lease"} is approved` : `Change to ${it.target?.code ?? "the lease"} sent for approval`);
      onClose();
    } catch (e) { toast(errText(e)); }
  };
  const notAChange = () => patch.mutate({ id: it.id, fields: { document_kind: "new_lease" } }, {
    onSuccess: () => { toast("Treated as a new lease. Confirm it from the list."); onClose(); }, onError: (e) => toast(errText(e)),
  });

  const evidence = (k: string) => {
    const x: IntakeValue | undefined = it.fields[k];
    return x?.quote && x.value === form[k as keyof Form] ? `From the document${x.page ? `, page ${x.page}` : ""}: “${x.quote}”` : undefined;
  };
  return (
    <Modal open onOpenChange={(o) => !o && onClose()} width={720}
      title={it.target ? `Change to ${it.target.code} · ${it.target.name}` : leaseLabel ? `Change to ${leaseLabel}` : "Change to an existing lease"}
      description={`Read from ${it.fileName ?? "the uploaded document"}. Check the change, then send it for approval: the lease is recalculated from the date it takes effect.`}>
      <p className="mb-4 border-l-2 border-blue bg-wash px-3 py-2 font-ui text-sm text-ink">{changeSentence(form)}</p>
      {it.status === "waiting" && <Banner tone="info" className="mb-3">This change waits for {it.target?.code ?? "its lease"} to be approved. Then it’s ready to send from this upload, and you’ll get a notification.</Banner>}
      {!edited.length && !moved && errors.length > 0 && <Banner tone="danger" className="mb-3">{errors.map((e) => e.message).join(" ")}</Banner>}
      {hints.length > 0 && <ul className="mb-3 list-disc pl-5 font-ui text-xs text-body">{hints.map((h, i) => <li key={i}>{h.message}</li>)}</ul>}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Which lease does it change? *" className="sm:col-span-2">
          <Select value={leaseId} disabled={done} onChange={(e) => setLeaseId(e.target.value)}>
            <option value="">{leaseLabel && !it.target ? leaseLabel : "Choose a lease"}</option>
            {it.target && !leases.some((l) => l.id === it.target!.id) && <option value={it.target.id}>{it.target.code} · {it.target.name}</option>}
            {leases.map((l) => <option key={l.id} value={l.id}>{l.code} · {l.name}{l.counterparty ? ` · ${l.counterparty}` : ""}</option>)}
          </Select>
        </Field>
        <Field label="Type of change *">
          <Select value={kind} disabled={done} onChange={(e) => set("change_kind")(e.target.value)}>
            <option value="">Choose</option>
            {EVENT_KINDS.filter((e) => ["modification", "term", "index", "termination"].includes(e.kind)).map((e) => <option key={e.kind} value={e.kind}>{e.title}</option>)}
          </Select>
        </Field>
        <Field label={kind === "termination" ? "Lease ends on *" : "Change takes effect *"} hint={evidence("effective_date")}>
          <DateField value={form.effective_date} disabled={done} onValueChange={set("effective_date")} />
        </Field>
        {kind !== "termination" && <Field label={`New rent per payment${kind === "index" ? " *" : ""}`} hint={evidence("new_rent") ?? "Leave empty if the rent doesn't change"}>
          <Input inputMode="decimal" value={form.new_rent} disabled={done} onChange={(e) => set("new_rent")(e.target.value)} />
        </Field>}
        {(kind === "term" || kind === "modification") && <Field label={`New end date${kind === "term" ? " *" : ""}`} hint={evidence("new_end_date")}>
          <DateField value={form.new_end_date} disabled={done} onValueChange={set("new_end_date")} />
        </Field>}
        {kind === "modification" && <Field label="Share of the space given up (%)" hint={evidence("space_reduction_pct") ?? "Only when part of the space is handed back"}>
          <Input inputMode="decimal" value={form.space_reduction_pct} disabled={done} onChange={(e) => set("space_reduction_pct")(e.target.value)} />
        </Field>}
        {kind === "termination" && <Field label="Exit payment" hint={evidence("termination_penalty") ?? "Any amount paid to end the lease early"}>
          <Input inputMode="decimal" value={form.termination_penalty} disabled={done} onChange={(e) => set("termination_penalty")(e.target.value)} />
        </Field>}
        <Field label="What changed? (shown to the approver)" className="sm:col-span-2">
          <Textarea rows={2} maxLength={2000} value={form.change_summary} disabled={done} onChange={(e) => set("change_summary")(e.target.value)} />
        </Field>
        {!done && <Field label="Who approves it?" className="sm:col-span-2">
          <Select value={approver} onChange={(e) => setPicked(e.target.value)}>{reviewers.length ? reviewers.map((m) => <option key={m.id} value={m.id}>{m.name} · {m.role}</option>) : <option value="">No reviewer available</option>}</Select>
        </Field>}
      </div>
      {!done && <div className="mt-5 flex flex-wrap justify-between gap-2">
        <Button variant="ghost" onClick={notAChange} disabled={busy}>It’s a new lease, not a change</Button>
        <span className="flex gap-2">
          {(edited.length > 0 || moved) && <Button loading={patch.isPending} onClick={() => void save().then(() => toast("Saved")).catch((e) => toast(errText(e)))}>Save</Button>}
          <Button variant="primary" loading={busy} disabledReason={waits ? (it.leaseId ? undefined : "Confirm the new lease first, or use Confirm all") : !leaseId ? "Choose the lease it changes" : !approver ? "No reviewer available" : !kind ? "Choose the type of change" : undefined} onClick={() => void submit()}>{waits ? "Hold until the lease is approved" : "Send for approval"}</Button>
        </span>
      </div>}
    </Modal>
  );
}
