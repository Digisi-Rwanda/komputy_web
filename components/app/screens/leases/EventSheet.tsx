"use client";
// Lease events (modify, extend, index, sublet, terminate): the engine previews the effect, then the event goes to an approver as a new version.
import { useState } from "react";
import { Button } from "@/components/app/atoms/Button";
import { DateField, Field, Input, Select, Textarea } from "@/components/app/atoms/Field";
import { Sheet } from "@/components/app/molecules/Overlays";
import { toast } from "@/components/app/molecules/Toast";
import { dateLabel, num, pctToRatio, type EventIn, type EventKind, type EventPreview } from "@/lib/app/adapters/leases";
import { ApiError } from "@/lib/api/client";
import { useLease, errText, reviewersOf, useAddEvent, useClassification, useLeasesSetup, usePreviewEvent } from "@/lib/hooks/leases";
import { accountLabel, fmt } from "./parts";

export const EVENT_KINDS: { kind: EventKind; title: string; body: string }[] = [
  { kind: "modification", title: "Rent or space changed", body: "You agreed a new rent or gave up part of the space. We work out the effect and show it before you send it." },
  { kind: "term", title: "Lease extended or shortened", body: "The lease now ends on a different date. We show the effect first." },
  { kind: "index", title: "Inflation (CPI) update", body: "The rent went up or down in line with an index, as the contract allows. Keeps the original discount rate." },
  { kind: "sublease", title: "Sublet to someone else", body: "You rent all or part of the space on to another tenant and stay on your own lease. We say whether it is a finance or an operating sublease, and why, before you send it." },
  { kind: "sublease_end", title: "Sublease ended early", body: "The tenant you sublet to left before the agreed date and the space is yours again. Your own lease goes on." },
  { kind: "impairment", title: "Asset worth less than its book value", body: "The space is empty or earns less than it costs you, so the leased asset is worth less than your books say. We write it down to what it is worth. What you owe stays the same." },
  { kind: "termination", title: "Lease ended early", body: "You are leaving before the end date. We show any gain or loss before you confirm." },
];

/** What each change means on a lease that is expensed (short-term or low-value, IFRS 16.6-7): there is no liability to remeasure. */
export const EXPENSED_BODY: Record<EventKind, string> = {
  modification: "The rent changed. What you already expensed stays. If a short-term lease then runs more than 12 months, we put it on your balance sheet from that date.",
  term: "You are staying longer or leaving sooner. If a short-term lease then runs more than 12 months from that date, we put it on your balance sheet and show you the amounts first.",
  index: "The rent went up or down in line with an index, as the contract allows.",
  sublease: "You rent all or part of the space on to another tenant and stay on your own lease.",
  sublease_end: "The tenant you sublet to left before the agreed date. Your own lease goes on.",
  impairment: "There is no asset on the balance sheet to write down.",
  termination: "You are leaving before the end date. The expense stops there, plus any penalty.",
};

/** IFRS for SMEs Section 20, an operating lease: only the expense changes, and there is no 12-month limit. */
const SMES_OPERATING_BODY: Record<EventKind, string> = {
  ...EXPENSED_BODY,
  modification: "The rent changed. What you already expensed stays, and the rest is worked out from the date of the change.",
  term: "You are staying longer or leaving sooner. What you already expensed stays, and the rest is worked out to the new end date.",
};
/** A finance lease under Section 20: an index rise is an expense as it is paid (20.11), not part of what you owe. */
const SMES_FINANCE_BODY: Partial<Record<EventKind, string>> = {
  index: "The rent went up or down in line with an index, as the contract allows. What you owe stays the same; the difference is an expense as you pay it.",
  sublease: "You rent all or part of the asset on to someone else and stay on your own lease. If they have it for most of its life, it is a finance lease: that part leaves your books and what they owe you becomes a receivable.",
};

/** What each change means for this lease: it depends on the framework and on whether the lease is on the balance sheet. */
export function useEventBody(id: string, exempt?: boolean) {
  const c = useClassification(id).data;
  const smes = c?.framework === "SMES", operating = smes && c?.treatment ? c.treatment.startsWith("operating") : !!exempt;
  return {
    smes, /** The rate of a lease that became a finance lease at a change (20.8), in per cent. */ changeRate: smes && c?.applied?.changeRate ? Number(c.applied.changeRate) * 100 : null,
    /** The day a finance lease became an operating lease (20.8): nothing is owed on the balance sheet from then. */ offOn: smes && c?.applied?.class === "finance" && c.applied.changeFrom ? c.applied.changeDate ?? null : null,
    expensed: smes ? operating : !!exempt, asPaid: c?.treatment === "operating_as_paid",
    body: (k: EventKind, normal: string) => smes ? (operating ? SMES_OPERATING_BODY[k] : SMES_FINANCE_BODY[k] ?? normal) : exempt ? EXPENSED_BODY[k] : normal,
  };
}

type Seg = Record<string, string | undefined> & { /** The change puts an expensed lease on the balance sheet (IFRS 16.7). */ moved?: boolean | string };
export function EventSheet({ lease, kind, ending, onClose }: {
  lease: { id: string; code: string; rev: number; currency: string; exempt?: boolean }; kind: EventKind | null;
  /** The sublease that ended early ("sublease_end"): its place in the lease's list. */ ending?: { index: number; sublessee: string; endDate: string } | null; onClose: () => void;
}) {
  const [eff, setEff] = useState(""), [amount, setAmount] = useState(""), [end, setEnd] = useState(""), [scope, setScope] = useState(""), [penalty, setPenalty] = useState(""), [rate, setRate] = useState(""), [reason, setReason] = useState("");
  const [who, setWho] = useState(""), [subEnd, setSubEnd] = useState(""), [subRent, setSubRent] = useState(""), [freq, setFreq] = useState("monthly"), [timing, setTiming] = useState("advance"), [share, setShare] = useState("");
  const [cls, setCls] = useState<"" | "finance" | "operating">(""), [clsWhy, setClsWhy] = useState(""), [rise, setRise] = useState(""), [subFv, setSubFv] = useState(""), [subRv, setSubRv] = useState("");
  const [moves, setMoves] = useState(false); // an expensed lease that this change puts on the balance sheet: it needs a discount rate
  const [fee, setFee] = useState(""), [feeBy, setFeeBy] = useState<"them" | "us">("them");
  const [slbOut, setSlbOut] = useState<"" | "kept" | "sold">(""), [slbCa, setSlbCa] = useState(""), [slbRate, setSlbRate] = useState("");
  const [basis, setBasis] = useState<"worth" | "loss">("worth"), [worth, setWorth] = useState(""), [method, setMethod] = useState<"" | "use" | "sell">("");
  const [preview, setPreview] = useState<EventPreview | null>(null);
  const [picked, setPicked] = useState(""), [problem, setProblem] = useState("");
  const setup = useLeasesSetup().data, reviewers = reviewersOf(setup);
  const home = setup?.entity?.currency || lease.currency; // the asset is in the books in your own currency, whatever the rent is paid in
  const approver = picked || reviewers[0]?.id || "";
  const previewM = usePreviewEvent(lease.id), addM = useAddEvent(lease.id);
  const { smes, expensed, asPaid, body: bodyOf } = useEventBody(lease.id, lease.exempt);
  const versions = useLease(lease.id).data?.versions;
  const slb = !!versions?.some((v) => v.terms?.saleLeaseback);
  // a transfer that was not a sale (IFRS 16.103): the rent repays a loan from the buyer, and ending early needs to know what happened to the asset
  const loan = !!versions?.some((v) => (v.terms?.saleLeaseback as { isSale?: boolean } | undefined)?.isSale === false);
  const ending103 = (kind ?? "modification") === "termination" && loan;
  const k = kind ?? "modification";
  const meta = EVENT_KINDS.find((e) => e.kind === k)!;
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(eff) && reason.trim().length >= 5 && (k !== "term" || !!end) && (k !== "index" || !!amount.trim())
    && (k !== "sublease_end" || !!ending) && (k !== "impairment" || (!!worth.trim() && !!method))
    && (!ending103 || slbOut === "kept" || (slbOut === "sold" && !!slbCa.trim() && (home === lease.currency || !!slbRate.trim())))
    && (k !== "sublease" || (!!who.trim() && !!subEnd && !!subRent.trim() && (!cls || clsWhy.trim().length >= 5)));
  const set = (f: (v: string) => void) => (v: string) => { f(v); setPreview(null); setProblem(""); };
  const body = (): EventIn => ({
    rev: lease.rev, event: k, effectiveDate: eff, reason: reason.trim(),
    ...(amount.trim() && (k === "index" || k === "modification") && { newAmount: amount.replace(/,/g, "").trim() }),
    ...(end && k === "term" && { newEndDate: end }),
    ...(scope.trim() && k === "modification" && { scopeDecrease: pctToRatio(scope) }),
    ...(penalty.trim() && k === "termination" && { terminationPenalty: penalty.replace(/,/g, "").trim() }),
    ...(rate.trim() && (k === "term" || k === "modification" || moves) && { rate: { value: pctToRatio(rate), source: "override", reason: reason.trim() } }),
    ...(k === "impairment" && { impairment: { basis, amount: worth.replace(/[,\s]/g, ""), ...(method && { method }) } }),
    ...(ending103 && slbOut && { slbEnd: { outcome: slbOut, ...(slbOut === "sold" && { carryingAmount: slbCa.replace(/[,\s]/g, ""), ...(home !== lease.currency && slbRate.trim() && { carryingRate: slbRate.replace(/[,\s]/g, "") }) }) } }),
    ...(k === "sublease_end" && ending && { subleaseEnd: { index: ending.index, fee: (feeBy === "us" && Number(fee.replace(/[,\s]/g, "")) > 0 ? "-" : "") + (fee.replace(/[,\s]/g, "") || "0") } }),
    ...(k === "sublease" && { sublease: {
      sublessee: who.trim(), endDate: subEnd, amount: subRent.replace(/,/g, "").trim(), frequency: freq, timing, share: share.trim() ? pctToRatio(share) : "1", escalationPct: rise.replace(/[,%\s]/g, "") || "0",
      ...(cls && { classification: cls, classificationReason: clsWhy.trim() }),
      ...(smes && !expensed && subFv.trim() && { fairValue: subFv.replace(/[,\s]/g, "") }),
      ...(smes && !expensed && subRv.trim() && { residualValue: subRv.replace(/[,\s]/g, "") }),
    } }),
  });
  const sub = preview?.sublease ?? null, imp = preview?.impairment ?? null;
  const close = () => { setPreview(null); setProblem(""); onClose(); };
  const g = (preview?.segment ?? {}) as Seg;
  const rows: [string, string | undefined, string | undefined][] = [["What you owe", g.liabBefore, g.L0], ["Right-of-use asset", g.rouBefore, g.R0], ...(g.loanBefore != null ? [["Loan from the buyer", g.loanBefore, g.loanAfter] as [string, string, string]] : [])];
  const other = sub && k === "sublease" ? (sub.suggested === "finance" ? "operating" : "finance") : null;

  return (
    <Sheet open={!!kind} onOpenChange={(o) => !o && close()} title={`${meta.title} · ${k === "sublease_end" && ending ? ending.sublessee : lease.code}`} description={bodyOf(k, meta.body)} width={520}
      footer={
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button onClick={close}>Cancel</Button>
          {!preview?.ok
            ? <Button variant="primary" loading={previewM.isPending} disabledReason={valid ? undefined : "Fill the effective date, reason (5+ characters) and required fields"}
                onClick={() => previewM.mutate(body(), { onSuccess: (p) => (p.ok && (p.segment || p.sublease || p.expense) ? (setProblem(""), setPreview(p), setMoves(!!(p.segment as Seg | null)?.moved || p.sublease?.headRou != null)) : setProblem("The engine couldn’t preview this event. Check the dates and amounts.")), onError: (e) => { setProblem(errText(e)); if (lease.exempt && e instanceof ApiError && e.fields?.rate) setMoves(true); } })}>Preview</Button>
            : <Button variant={k === "termination" ? "danger" : "primary"} loading={addM.isPending} disabledReason={approver ? undefined : "No reviewer available"}
                onClick={() => addM.mutate({ ...body(), approverId: approver }, { onSuccess: () => { toast(`${meta.title} on ${lease.code} sent for approval`); close(); }, onError: (e) => toast(errText(e)) })}>Submit for approval</Button>}
        </div>
      }>
      <div className="grid gap-4">
        <Field label={k === "impairment" ? "Which day did you check its value? *" : k === "sublease" ? "Sublease starts on *" : k === "sublease_end" ? "First day the space is back with you *" : "From which date? *"} hint={k === "impairment" ? "Usually a month end. We compare with your books at the close of that day" : k === "sublease_end" && ending ? `It was due to end on ${dateLabel(ending.endDate)}. Rent due before this day counts as received` : undefined}><DateField value={eff} onValueChange={set(setEff)} /></Field>
        {k === "sublease" && <>
          <Field label="Subletting to *"><Input value={who} maxLength={200} onChange={(e) => set(setWho)(e.target.value)} /></Field>
          <Field label="Sublease ends on *" hint="On or before your own lease ends"><DateField value={subEnd} onValueChange={set(setSubEnd)} /></Field>
          <Field label={`Rent they pay you per payment (${lease.currency}) *`}><Input inputMode="decimal" value={subRent} onChange={(e) => set(setSubRent)(e.target.value)} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="They pay"><Select value={freq} onChange={(e) => set(setFreq)(e.target.value)}><option value="monthly">Monthly</option><option value="quarterly">Quarterly</option><option value="semiannual">Every six months</option><option value="annual">Yearly</option></Select></Field>
            <Field label="Paid"><Select value={timing} onChange={(e) => set(setTiming)(e.target.value)}><option value="advance">In advance</option><option value="arrears">In arrears</option></Select></Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Share of the space sublet (%)" hint="Leave empty if you sublet all of it"><Input inputMode="decimal" value={share} onChange={(e) => set(setShare)(e.target.value)} /></Field>
            <Field label="Their rent rises each year by (%)" hint="Leave empty if it stays the same"><Input inputMode="decimal" value={rise} onChange={(e) => set(setRise)(e.target.value)} /></Field>
          </div>
          {smes && !expensed && <Field label={`What the part you sublet is worth today (${lease.currency})`} hint="Its fair value. Needed only if the sublease is a finance lease: we work out the rate in it from this (IFRS for SMEs 20.17)">
            <Input inputMode="decimal" value={subFv} onChange={(e) => set(setSubFv)(e.target.value)} /></Field>}
          {smes && !expensed && subFv.trim() && <Field label={`What it will be worth when it comes back to you (${lease.currency})`} hint="If the sublease ends before your own lease, what the part you sublet will still be worth then. Leave empty if nothing (IFRS for SMEs 20.17(b))">
            <Input inputMode="decimal" value={subRv} onChange={(e) => set(setSubRv)(e.target.value)} /></Field>}
        </>}
        {k === "sublease_end" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={`Paid for leaving early (${lease.currency})`} hint="Leave empty if nothing was paid"><Input inputMode="decimal" value={fee} onChange={(e) => set(setFee)(e.target.value)} /></Field>
            <Field label="Who paid it?"><Select value={feeBy} onChange={(e) => { setFeeBy(e.target.value as typeof feeBy); setPreview(null); setProblem(""); }}><option value="them">They paid us</option><option value="us">We paid them</option></Select></Field>
          </div>
        )}
        {k === "impairment" && <>
          <Field label="What do you know?"><Select value={basis} onChange={(e) => { setBasis(e.target.value as typeof basis); setPreview(null); setProblem(""); }}><option value="worth">What the leased asset is worth now</option><option value="loss">Its share of a loss on a group of assets</option></Select></Field>
          <Field label={`${basis === "worth" ? "Worth now" : "Its share of the loss"} (${home}) *`} hint={basis === "worth" ? "What using it, or subletting it, will still earn you over the rest of the lease, in today’s money. 0 if nothing. To take back an earlier write-down, enter what it is worth again" : "When you test a whole shop or branch together, the part of its loss that falls on this lease"}><Input inputMode="decimal" value={worth} onChange={(e) => set(setWorth)(e.target.value)} /></Field>
          <Field label="How did you work it out? *" hint="The notes to your accounts must say which"><Select value={method} onChange={(e) => { setMethod(e.target.value as typeof method); setPreview(null); setProblem(""); }}><option value="">Choose</option><option value="use">From what using it will earn (value in use)</option><option value="sell">From what the market would pay (fair value less costs)</option></Select></Field>
        </>}
        {k === "term" && <Field label="New end date *"><DateField value={end} onValueChange={set(setEnd)} /></Field>}
        {(k === "index" || k === "modification") && <Field label={`New rent per payment (${lease.currency})${k === "index" ? " *" : ""}`}><Input inputMode="decimal" value={amount} onChange={(e) => set(setAmount)(e.target.value)} /></Field>}
        {k === "modification" && !expensed && <Field label="Space given up (%)" hint="For example 25 if you gave back a quarter of the floor. Leave empty if none"><Input inputMode="decimal" value={scope} onChange={(e) => set(setScope)(e.target.value)} /></Field>}
        {(moves || ((k === "term" || k === "modification") && !expensed)) && <Field label="New discount rate (% per year)" hint="Leave empty and we use the company rate"><Input inputMode="decimal" value={rate} onChange={(e) => set(setRate)(e.target.value)} /></Field>}
        {ending103 && <Field label="What happened to the asset? *" hint="The transfer wasn't a sale, so the asset is still on your books and the rent repays a loan from the buyer (IFRS 16.103)">
          <Select value={slbOut} onChange={(e) => { setSlbOut(e.target.value as typeof slbOut); setPreview(null); setProblem(""); }}>
            <option value="">Choose</option><option value="kept">We paid the buyer off and keep the asset</option><option value="sold">The buyer keeps the asset: it is sold that day</option>
          </Select></Field>}
        {ending103 && slbOut === "sold" && <Field label={`What the asset stood at in your books that day (${home}) *`} hint="Its carrying amount. It leaves your books, sold to the buyer"><Input inputMode="decimal" value={slbCa} onChange={(e) => set(setSlbCa)(e.target.value)} /></Field>}
        {ending103 && slbOut === "sold" && home !== lease.currency && <Field label={`Exchange rate that day (${home} for one ${lease.currency}) *`}><Input inputMode="decimal" value={slbRate} onChange={(e) => set(setSlbRate)(e.target.value)} /></Field>}
        {k === "termination" && <Field label={ending103 ? `What you paid the buyer to end it (${lease.currency})` : `Penalty paid for leaving early (${lease.currency})`}><Input inputMode="decimal" value={penalty} onChange={(e) => set(setPenalty)(e.target.value)} /></Field>}
        <Field label="What happened? *" hint={k === "impairment" ? "What made it worth less, or more again. Shown to the approver and in the notes" : "A short note, e.g. “Addendum signed 3 March”. Shown to the approver"}><Textarea rows={3} maxLength={2000} value={reason} onChange={(e) => set(setReason)(e.target.value)} /></Field>
        <Field label="Who approves it?">
          <Select value={approver} onChange={(e) => setPicked(e.target.value)}>{reviewers.length ? reviewers.map((m) => <option key={m.id} value={m.id}>{m.name} · {m.role}</option>) : <option value="">No reviewer available</option>}</Select>
        </Field>
        {problem && <p role="alert" ref={(el) => el?.scrollIntoView({ block: "nearest" })} className="border border-bad/40 bg-bad/5 p-3 font-ui text-sm text-ink">{problem}</p>}
        {sub?.headRou != null && (
          <div aria-live="polite" className="border border-line bg-wash/40 p-4 font-ui text-sm">
            <p className="font-mono text-[0.7rem] tracking-[0.06em] uppercase">Your own lease goes onto the balance sheet</p>
            <p className="mt-1 text-body">A lease you sublet can’t stay expensed as low value (IFRS 16 B7). From {dateLabel(eff)} it shows {fmt(num(sub.headLiability))} owed to your landlord and an asset of {fmt(num(sub.headRou))}. What you already expensed stays.</p>
          </div>
        )}
        {sub && k === "sublease_end" && (
          <div aria-live="polite" className="border border-line bg-wash/40 p-4 font-ui text-sm">
            <p className="font-mono text-[0.7rem] tracking-[0.06em] uppercase">Effect of this change</p>
            {sub.classification === "finance" ? <>
              <p className="mt-1 text-body">The space comes back onto your books as an asset of {fmt(num(sub.netInvestment))}, the amount they still owed you, and the receivable goes. You depreciate it over the rest of your own lease.</p>
              <p className="mt-1">Gain / (loss) now: <b className="font-mono tabular-nums">{fmt(num(sub.gain))}</b></p>
            </> : <p className="mt-1 text-body">Their rent stops counting as income from that day.{num(sub.accruedBefore ?? "0") !== 0 && ` The ${fmt(Math.abs(num(sub.accruedBefore!)))} ${num(sub.accruedBefore!) > 0 ? "of income booked ahead of the rent is taken back" : "of rent received ahead becomes income"} that month.`}{num(sub.endFee ?? "0") !== 0 && ` The ${fmt(Math.abs(num(sub.endFee!)))} ${num(sub.endFee!) > 0 ? "they paid you adds to" : "you paid them comes off"} sublease income.`}</p>}
            <p className="mt-2 text-body">You still owe your own landlord as before.</p>
          </div>
        )}
        {sub && k !== "sublease_end" && (
          <div aria-live="polite" className="border border-line bg-wash/40 p-4 font-ui text-sm">
            <p className="font-mono text-[0.7rem] tracking-[0.06em] uppercase">{sub.classification === "finance" ? "Finance sublease" : "Operating sublease"}</p>
            <p className="mt-1 text-body">{sub.basis}</p>
            <p className="mt-2 text-body">{sub.classification === "finance"
              ? `The space you sublet leaves your books (${fmt(num(sub.rouDerecognised))} of the asset) and what they owe you comes on as a receivable of ${fmt(num(sub.netInvestment))}. You still owe your own landlord as before.`
              : sub.fixed && expensed ? "Your own lease stays expensed as before. Their rent is income, spread evenly over the sublease."
              : "The asset stays on your books and keeps being depreciated. Their rent is income, spread evenly over the sublease."}</p>
            {sub.classification === "finance" && <p className="mt-1">Gain / (loss) now: <b className="font-mono tabular-nums">{fmt(num(sub.gain))}</b></p>}
            {smes && sub.classification === "finance" && sub.rate && <p className="mt-1 text-body">Measured at the rate implicit in the sublease, {(num(sub.rate) * 100).toFixed(2)}% a year: the rate at which their rent{sub.residualValue ? " and what comes back at the end are" : " is"} worth what you sublet (IFRS for SMEs 20.17).{sub.residualValue && <> When it ends, {fmt(num(sub.residualValue))} goes back onto your asset.</>}</p>}
            {!sub.fixed && <Field className="mt-3" label="Classify it as">
              <Select value={cls} onChange={(e) => { setCls(e.target.value as typeof cls); setPreview(null); }}>
                <option value="">{sub.suggested === "finance" ? "Finance" : "Operating"} (Komputy’s view)</option>
                <option value={other!}>{other === "finance" ? "Finance" : "Operating"} (your judgement)</option>
              </Select>
            </Field>}
          </div>
        )}
        {k === "sublease" && cls && <Field label="Why do you classify it differently? *" hint="Shown to the approver and in the notes"><Textarea rows={2} maxLength={2000} value={clsWhy} onChange={(e) => set(setClsWhy)(e.target.value)} /></Field>}
        {preview?.ok && preview.expense && (
          <div aria-live="polite" className="border border-line bg-wash/40 p-4">
            <p className="font-mono text-[0.7rem] tracking-[0.06em] uppercase">Effect of this change</p>
            <dl className="mt-2 font-mono text-sm"><div className="flex justify-between gap-3 py-1.5"><dt className="font-ui">Expense still to come</dt><dd className="tabular-nums">{fmt(num(preview.expense.before))} → {fmt(num(preview.expense.after))}</dd></div></dl>
            <p className="mt-1 font-ui text-sm text-body">{k === "termination"
              ? `Booked in the month you leave: rent for the days not used that you already paid, and any penalty${slb ? ", less what was still to come off your rent from the sale" : ""}.`
              : asPaid ? `Expensed as the rent falls due, to ${dateLabel(preview.expense.endDate)}. Nothing comes onto the balance sheet.`
              : `Spread evenly from the date of the change to ${dateLabel(preview.expense.endDate)}. Nothing comes onto the balance sheet.`}</p>
            {preview.expense.loanReleased && num(preview.expense.loanReleased) !== 0 && <p className="mt-1 font-ui text-sm text-body">Your rent no longer repays {fmt(num(preview.expense.loanReleased))} of the buyer’s loan, so that part is a gain.</p>}
          </div>
        )}
        {smes && preview?.ok && (k === "term" || k === "modification") && (
          <p className="font-ui text-sm text-body">New terms mean checking again whether this is a finance or an operating lease (IFRS for SMEs 20.8). Once this is approved, confirm it on the lease’s Summary. Simply renewing doesn’t need it.</p>
        )}
        {preview?.ok && imp && (
          <div aria-live="polite" className="border border-line bg-wash/40 p-4">
            <p className="font-mono text-[0.7rem] tracking-[0.06em] uppercase">Effect of this change</p>
            <dl className="mt-2 divide-y divide-line font-mono text-sm">
              <div className="flex justify-between gap-3 py-1.5"><dt className="font-ui">Leased asset ({imp.currency})</dt><dd className="tabular-nums">{fmt(num(imp.before))} → {fmt(num(imp.after))}</dd></div>
              <div className="flex justify-between gap-3 py-1.5"><dt className="font-ui">{num(imp.after) < num(imp.before) ? "Loss in profit and loss" : "Income in profit and loss"}</dt><dd className="tabular-nums">{fmt(Math.abs(num(imp.before) - num(imp.after)))}</dd></div>
            </dl>
            <p className="mt-1 font-ui text-sm text-body">{imp.limited && "We stopped at what the asset would have stood at without the earlier write-down: the rules don’t allow more. "}From the next day, the new amount is depreciated over the rest of the lease. What you owe doesn’t change.</p>
          </div>
        )}
        {preview?.ok && !sub && !imp && !preview.expense && (
          <div aria-live="polite" className="border border-line bg-wash/40 p-4">
            <p className="font-mono text-[0.7rem] tracking-[0.06em] uppercase">{g.moved ? "This lease goes onto the balance sheet" : "Effect of this change"}</p>
            {g.moved && <p className="mt-1 font-ui text-sm text-body">It no longer qualifies as a short-term lease, so from {dateLabel(eff)} it counts as a new lease (IFRS 16.7). What you already expensed stays.{num(g.carried) !== 0 && (num(g.carried) > 0
              ? ` The ${fmt(num(g.carried))} of rent you paid but haven’t expensed yet is part of the asset.`
              : ` The ${fmt(-num(g.carried))} you expensed but haven’t paid yet comes off the asset.`)}{num(g.deferred ?? "0") !== 0 && (num(g.deferred) > 0
              ? ` The ${fmt(num(g.deferred))} of the gain on the sale that was still to come off your rent comes off the asset instead.`
              : ` The ${fmt(-num(g.deferred))} from the sale that was still to be added to your rent is part of the asset.`)} We discounted the rent still to pay at {(num(g.rate) * 100).toFixed(2)}%.</p>}
            <dl className="mt-2 divide-y divide-line font-mono text-sm">
              {rows.map(([l, a, b]) => <div key={l} className="flex justify-between gap-3 py-1.5"><dt className="font-ui">{l}</dt><dd className="tabular-nums">{fmt(a == null ? null : num(a))} → {fmt(b == null ? null : num(b))}</dd></div>)}
              {g.gainLoss != null && !g.moved && !preview.slbEnd && <div className="flex justify-between py-1.5"><dt className="font-ui">Gain / (loss) in profit and loss</dt><dd className="tabular-nums">{fmt(num(g.gainLoss))}</dd></div>}
            </dl>
            {preview.slbEnd && <div className="mt-2 font-ui text-sm">
            <p className="mt-1 text-body">{preview.slbEnd.outcome === "sold"
              ? `The buyer keeps the asset, so it is sold that day: its ${fmt(num(preview.slbEnd.carryingAmount ?? "0"))} leaves your books, and the ${fmt(num(preview.slbEnd.loan))} still owed on the buyer's loan goes${num(preview.slbEnd.paid) ? `, with the ${fmt(num(preview.slbEnd.paid))} you paid` : ""}.`
              : `You pay the buyer's loan off and keep the asset: the ${fmt(num(preview.slbEnd.loan))} still owed goes${num(preview.slbEnd.paid) ? ` against the ${fmt(num(preview.slbEnd.paid))} you paid` : ""}. The asset stays in your books as it is.`}</p>
            <p className="mt-1">{preview.slbEnd.outcome === "sold" ? "Gain / (loss) on the sale" : "Gain / (loss) now"}: <b className="font-mono tabular-nums">{fmt(num(preview.slbEnd.gain))}</b></p>
            </div>}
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
