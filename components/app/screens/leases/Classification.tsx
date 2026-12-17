"use client";
import { useState } from "react";
import { Button } from "@/components/app/atoms/Button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/app/atoms/Field";
import { toast } from "@/components/app/molecules/Toast";
import { dateLabel, type ClassFacts, type LeaseClassification } from "@/lib/app/adapters/leases";
import { classPending, errText, useClassification, useClassify } from "@/lib/hooks/leases";
import { Cell, when } from "./parts";

const CLASS_LABEL: Record<string, string> = { finance: "Finance lease", operating: "Operating lease" };
const A_CLASS: Record<string, string> = { finance: "a finance lease", operating: "an operating lease" };
const other = (cls: string) => (cls === "finance" ? "operating" : "finance");
const TREATMENT: Record<string, string> = {
  capitalised: "On the balance sheet: an asset and a liability, with interest and depreciation.",
  operating: "Expensed straight-line over the term. Nothing on the balance sheet.",
  operating_as_paid: "Expensed as the payments fall due, because the rent rises with general inflation (20.15(b)).",
  expensed: "Expensed (short-term or low-value).",
};

/**
 * IFRS for SMEs Section 20: is this a finance or an operating lease? Komputy suggests the class from the 20.5
 * situations and the facts recorded here; a reviewer confirms or overrides it with a reason. Shown only for companies
 * on IFRS for SMEs.
 */
export function LeaseClassificationCell({ id }: { id: string }) {
  const q = useClassification(id);
  const [editing, setEditing] = useState(false);
  const d = q.data;
  if (!d || d.framework !== "SMES") return null;
  const a = d.applied;
  const since = a?.changeFrom ? a.changeDate : null;
  const pending = classPending(d);
  // the last change the two sides agreed to since the class was decided: it has to be looked at again (20.8)
  const last = a?.changes?.at(-1), moved = since ? a?.changes?.find((c) => c.n === a.changeFrom) : undefined;
  const now = since ? other(a!.class) : a?.class ?? "";
  const recheck = last && !since && last.n > (d.facts.checkedTo ?? 0) ? last : undefined;
  if (a?.class === "financing") return ( // a sale and leaseback with a price to buy it back: no sale and no lease (23.51)
    <Cell title="Not a lease: a loan from the buyer" sub="IFRS for SMEs 23.51 · you can buy the asset back, so you keep control of it">
      <ul className="list-disc space-y-1 pl-5 font-ui text-sm text-body">{a.reasons.map((r, i) => <li key={i}>{r}</li>)}</ul>
    </Cell>
  );
  return (
    <Cell
      title="Finance or operating lease"
      sub="IFRS for SMEs Section 20 · the lease is a finance lease when it transfers substantially all the risks and rewards of owning the asset"
      right={!editing && <Button size="sm" variant="secondary" onClick={() => setEditing(true)}>{d.decision ? "Change" : "Confirm or change"}</Button>}
    >
      {editing ? <ClassifyForm id={id} d={d} onDone={() => setEditing(false)} /> : (
        <div className="space-y-3 font-ui text-sm">
          {a ? (
            <>
              <p>
                <b>{since ? `${CLASS_LABEL[now]} since ${dateLabel(since)}` : CLASS_LABEL[a.class] ?? a.class}</b>{" "}
                <span className={a.decided ? "text-ok" : "text-ochre"}>{a.decided ? "· confirmed by a reviewer" : "· Komputy's suggestion, not yet confirmed"}</span>
              </p>
              {d.treatment && TREATMENT[d.treatment] && <p className="text-body">{TREATMENT[d.treatment]}</p>}
              {since && now === "operating" && <p className="text-body">A finance lease until then. The asset and what you owed came off the balance sheet that day, the difference is a gain or loss, and what was left to pay is expensed over the rest of the term.</p>}
              {since && now === "finance" && <p className="text-body">An operating lease until then. The rent already expensed stays, and what was left to pay went onto the balance sheet that day at {(Number(a.changeRate) * 100).toFixed(2)}%{a.changeAtFairValue ? ", the rate that gives the asset’s fair value (20.9)" : ", your rate for the time left"}.</p>}
              <ul className="list-disc space-y-1 pl-5 text-body">{(moved ?? a).reasons.map((r, i) => <li key={i}>{r}</li>)}</ul>
              {moved && moved.suggested !== now && <p className="text-xs text-subtle">On what is recorded, Komputy suggested it was still {A_CLASS[moved.suggested]}; the reviewer decided otherwise.</p>}
              {a.decided && !since && a.suggested !== a.class && <p className="text-xs text-subtle">Komputy suggested {CLASS_LABEL[a.suggested]?.toLowerCase()}; the reviewer decided otherwise.</p>}
            </>
          ) : <p className="text-body">The class appears once the lease is approved and calculated.</p>}
          {recheck && (
            <div className="border border-line bg-wash p-3">
              <p><b>The terms changed on {dateLabel(recheck.from)}. Look at the class again (20.8).</b></p>
              <p className="mt-1 text-body">From then, Komputy suggests it is {recheck.suggested === a?.class ? "still " : ""}{A_CLASS[recheck.suggested]}. {recheck.reasons.join(" ")}</p>
              <p className="mt-1 text-xs text-subtle">The books change only if a reviewer decides it. A simple renewal doesn’t need this.</p>
            </div>
          )}
          {d.rationale && <p className="border-l-2 border-line pl-3 text-body">{d.rationale}{d.decidedAt ? <span className="text-subtle"> · {when(d.decidedAt)}</span> : null}</p>}
          {pending && <p className="text-xs text-subtle">Recalculating the lease with the new decision…</p>}
        </div>
      )}
    </Cell>
  );
}

function ClassifyForm({ id, d, onDone }: { id: string; d: LeaseClassification; onDone: () => void }) {
  const save = useClassify(id);
  // "change:3": the class it had at the start until version 3, the other one from then
  const start = (d.facts?.changeFrom ? d.decision : d.applied?.class) ?? "operating";
  const [decision, setDecision] = useState<string>(d.facts?.changeFrom ? `change:${d.facts.changeFrom}` : d.decision ?? "");
  const [fvThen, setFvThen] = useState(d.facts?.changeFairValue ?? "");
  const changes = d.applied?.changes ?? [];
  const change = changes.find((c) => decision === `change:${c.n}`);
  const [rationale, setRationale] = useState(d.rationale);
  const [f, setF] = useState<ClassFacts>(d.facts ?? {});
  const [life, setLife] = useState(d.facts?.economicLifeYears != null ? String(d.facts.economicLifeYears) : "");
  const [fv, setFv] = useState(d.facts?.fairValue ?? "");
  const tick = (k: keyof ClassFacts) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.checked });
  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const lifeN = life.trim() ? Number(life) : null;
    if (lifeN !== null && !(lifeN > 0)) return toast("Economic life must be a number of years above zero.");
    const fvS = fv.replace(/,/g, "").trim();
    if (fvS && !/^\d+(\.\d+)?$/.test(fvS)) return toast("Fair value must be an amount, for example 25000000.");
    const thenS = change && start === "operating" ? fvThen.replace(/,/g, "").trim() : "";
    if (thenS && !/^\d+(\.\d+)?$/.test(thenS)) return toast("Fair value must be an amount, for example 25000000.");
    save.mutate(
      {
        decision: change ? (start as "finance" | "operating") : (decision as "finance" | "operating" | "") || null, rationale,
        facts: { ...f, economicLifeYears: lifeN, fairValue: fvS || null, changeFrom: change?.n ?? null, changeFairValue: thenS || null },
      },
      { onSuccess: () => { toast("Saved. The lease is being recalculated."); onDone(); }, onError: (e) => toast(errText(e)) },
    );
  };
  return (
    <form className="space-y-4 font-ui text-sm" onSubmit={submit}>
      <p className="text-body">Record what you know about the asset. Komputy uses it to suggest the class; leave anything you don&apos;t know blank.</p>
      <div className="grid gap-2 sm:grid-cols-2">
        <Checkbox label="Ownership passes to us at the end of the lease" checked={!!f.transfersOwnership} onChange={tick("transfersOwnership")} />
        <Checkbox label="The asset is specialised: only we could use it without major changes" checked={!!f.specialised} onChange={tick("specialised")} />
        <Checkbox label="The rent rises in line with expected general inflation" checked={!!f.inflationLinked} onChange={tick("inflationLinked")} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Economic life of the asset (years)" hint="How long the asset can be used, by anyone"><Input inputMode="decimal" value={life} onChange={(e) => setLife(e.target.value)} /></Field>
        <Field label="Fair value of the asset" hint="What it would cost to buy at the start of the lease"><Input inputMode="decimal" value={fv} onChange={(e) => setFv(e.target.value)} /></Field>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Decision">
          <Select value={decision} onChange={(e) => setDecision(e.target.value)}>
            <option value="">Follow Komputy&apos;s suggestion</option>
            <option value="finance">Finance lease</option>
            <option value="operating">Operating lease</option>
            {changes.map((c) => <option key={c.n} value={`change:${c.n}`}>{CLASS_LABEL[other(start)]} since the change on {dateLabel(c.from)}</option>)}
          </Select>
        </Field>
        <Field label="Why" hint={decision ? "Required when you decide the class" : "Optional"}><Textarea value={rationale} maxLength={2000} onChange={(e) => setRationale(e.target.value)} /></Field>
      </div>
      {change && start === "finance" && (
        <p className="border border-line bg-wash p-3 text-body">It stays a finance lease until {dateLabel(change.from)}. That day the asset and what you owe come off the balance sheet, the difference is a gain or loss, and the rent still to pay is expensed over the rest of the term. If that month is closed, the difference posts in the next month you close.</p>
      )}
      {change && start === "operating" && (
        <div className="space-y-3 border border-line bg-wash p-3">
          <p className="text-body">It stays an operating lease until {dateLabel(change.from)}. From then, what is left to pay goes onto the balance sheet. If that month is closed, the difference posts in the next month you close.</p>
          <Field label={`Fair value of the asset on ${dateLabel(change.from)}`} hint="Optional. If it is lower than the rent still to pay is worth, the lease is recorded at fair value (20.9)"><Input inputMode="decimal" value={fvThen} onChange={(e) => setFvThen(e.target.value)} /></Field>
        </div>
      )}
      <div className="flex gap-2">
        <Button type="submit" variant="primary" loading={save.isPending} disabledReason={decision && !rationale.trim() ? "Say why" : undefined}>Save</Button>
        <Button type="button" variant="secondary" onClick={onDone}>Cancel</Button>
      </div>
    </form>
  );
}
