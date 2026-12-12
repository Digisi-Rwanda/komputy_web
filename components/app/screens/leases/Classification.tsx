"use client";
import { useState } from "react";
import { Button } from "@/components/app/atoms/Button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/app/atoms/Field";
import { toast } from "@/components/app/molecules/Toast";
import type { ClassFacts, LeaseClassification } from "@/lib/app/adapters/leases";
import { errText, useClassification, useClassify } from "@/lib/hooks/leases";
import { Cell, when } from "./parts";

const CLASS_LABEL: Record<string, string> = { finance: "Finance lease", operating: "Operating lease" };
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
  const pending = !!d.decision && (!a || a.class !== d.decision || !a.decided);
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
                <b>{CLASS_LABEL[a.class] ?? a.class}</b>{" "}
                <span className={a.decided ? "text-ok" : "text-ochre"}>{a.decided ? "· confirmed by a reviewer" : "· Komputy's suggestion, not yet confirmed"}</span>
              </p>
              {d.treatment && TREATMENT[d.treatment] && <p className="text-body">{TREATMENT[d.treatment]}</p>}
              <ul className="list-disc space-y-1 pl-5 text-body">{a.reasons.map((r, i) => <li key={i}>{r}</li>)}</ul>
              {a.decided && a.suggested !== a.class && <p className="text-xs text-subtle">Komputy suggested {CLASS_LABEL[a.suggested]?.toLowerCase()}; the reviewer decided otherwise.</p>}
            </>
          ) : <p className="text-body">The class appears once the lease is approved and calculated.</p>}
          {d.rationale && <p className="border-l-2 border-line pl-3 text-body">{d.rationale}{d.decidedAt ? <span className="text-subtle"> · {when(d.decidedAt)}</span> : null}</p>}
          {pending && <p className="text-xs text-subtle">Recalculating the lease with the new decision…</p>}
        </div>
      )}
    </Cell>
  );
}

function ClassifyForm({ id, d, onDone }: { id: string; d: LeaseClassification; onDone: () => void }) {
  const save = useClassify(id);
  const [decision, setDecision] = useState<"" | "finance" | "operating">(d.decision ?? "");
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
    save.mutate(
      { decision: decision || null, rationale, facts: { ...f, economicLifeYears: lifeN, fairValue: fvS || null } },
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
          <Select value={decision} onChange={(e) => setDecision(e.target.value as "" | "finance" | "operating")}>
            <option value="">Follow Komputy&apos;s suggestion</option>
            <option value="finance">Finance lease</option>
            <option value="operating">Operating lease</option>
          </Select>
        </Field>
        <Field label="Why" hint={decision ? "Required when you decide the class" : "Optional"}><Textarea value={rationale} maxLength={2000} onChange={(e) => setRationale(e.target.value)} /></Field>
      </div>
      <div className="flex gap-2">
        <Button type="submit" variant="primary" loading={save.isPending} disabledReason={decision && !rationale.trim() ? "Say why" : undefined}>Save</Button>
        <Button type="button" variant="secondary" onClick={onDone}>Cancel</Button>
      </div>
    </form>
  );
}
