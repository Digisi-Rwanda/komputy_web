"use client";
// New lease wizard on a server draft: POST /register creates it, each step PATCHes with `rev`, the engine calculates, then it goes to an approver.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Info, Lock } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/app/atoms/Button";
import { Checkbox, DateField, Field, Input, Select, Textarea } from "@/components/app/atoms/Field";
import { Banner } from "@/components/app/molecules/Cards";
import { MacroStepper } from "@/components/app/molecules/Steppers";
import { FileRow } from "@/components/app/molecules/Upload";
import { toast } from "@/components/app/molecules/Toast";
import { LineChart, fmtCompact } from "@/components/app/charts";
import { ApiError } from "@/lib/api/client";
import { uploadLeaseDocument } from "@/lib/api/upload";
import { qk } from "@/lib/query/keys";
import { CURRENCIES, latestVersion, num, pct, pctToRatio, toLoanRows, toRows, type Calc, type LeaseDetailDto, type ScheduleRowDto } from "@/lib/app/adapters/leases";
import {
  calculate, createLease, errText, patchLease, rateOverride, reviewersOf, standardName, submitLease, useCounterparties, useDuplicates, useLeaseRaw, useLeasesSetup, useSuggestedRate, useAddCounterparty,
} from "@/lib/hooks/leases";
import { Cell, Failed, Loading, SectionTitle, fmt, linkCls } from "./parts";
import { ScheduleTable } from "./Schedule";

import { STEP_KEYS, type StepKey } from "@/lib/app/routes";
import { useRulesInUse } from "@/lib/platform/rulebook";
const LABELS = ["The lease", "Rent", "Expert checks", "Discount rate", "Results", "Approval"];
const CLASSES = [["property", "Building or office"], ["vehicles", "Vehicle"], ["equipment", "Machinery or equipment"], ["it", "IT equipment"], ["land", "Land"]] as const;
type Rec = Record<string, unknown>;
const str = (x: unknown) => (x == null ? "" : String(x));
const dec = (s: string) => s.replace(/,/g, "").trim() || "0";

/** Currencies offered for the rent; any other three-letter code arrives through imports. */

/** Sale and leaseback facts (terms.saleLeaseback), as form strings. */
function slbOf(x: unknown) {
  const s = (x && typeof x === "object" ? x : null) as Rec | null, on = !!s && s.isSale != null;
  return {
    slbOn: on, slbSale: !on || s!.isSale !== false, slbProceeds: on ? str(s!.proceeds).replace(/^0(\.0+)?$/, "") : "", slbFv: on ? str(s!.fairValue).replace(/^0(\.0+)?$/, "") : "", // never 0: a 0 is "not entered yet"
    slbCa: on ? str(s!.carryingAmount) : "", slbRepurchase: on ? str(s!.repurchasePrice).replace(/^0$/, "") : "",
    slbBelowMarket: on && s!.rentBelowMarket === true, slbRate: on ? str(s!.carryingRate).replace(/^0$/, "") : "",
  };
}

/** Form state from the server draft (latest version's terms and assessment). */
function formOf(d?: LeaseDetailDto) {
  const v = d && latestVersion(d), t = (v?.terms ?? {}) as Rec, a = (v?.assessment ?? {}) as Rec, rule = (t.paymentRule ?? {}) as Rec;
  return {
    name: d?.name ?? "", counterparty: d?.counterparty ?? "", currency: d?.currency ?? "", cls: d?.assetClass || "property", location: d?.location ?? "",
    start: str(t.commencementDate), end: str(t.endDate), payment: str(rule.amount).replace(/^0(\.0+)?$/, ""), frequency: str(rule.frequency) || "monthly", timing: rule.timing === "advance" ? "advance" : "arrears",
    idc: str(t.initialDirectCosts).replace(/^0$/, ""),
    esc: escOf(rule.escalation),
    identified: a.identifiedAsset !== false, control: a.rightToControl !== false, exemption: str(a.exemption).replace(/-/g, "_") || "none", rationale: str(a.termRationale), valueNew: str(a.valueWhenNew),
    src: v?.rate?.source === "override" ? "override" : "ibr", override: v?.rate?.source === "override" && v.rate.value ? String(pct(v.rate.value)) : "", reason: v?.rate?.source === "override" ? str(v.rate.reason) : "",
    ...slbOf(t.saleLeaseback),
    prior: { terms: t, assessment: a },
  };
}
type Form = ReturnType<typeof formOf>;
/** Yearly rent increase as typed ("5") from a fixed_pct rule; other escalation types are kept as they are. */
function escOf(e: unknown) {
  const x = (e ?? {}) as Rec;
  return x.type === "fixed_pct" && x.pct != null ? String(pct(String(x.pct)) ?? "") : "";
}
function escalationOf(f: Form) {
  const prior = ((f.prior.terms.paymentRule as Rec | undefined)?.escalation ?? { type: "none" }) as Rec;
  if (prior.type !== "none" && prior.type !== "fixed_pct") return prior;
  return f.esc.trim() ? { type: "fixed_pct", pct: pctToRatio(f.esc.replace(/,/g, "")), everyMonths: Number(prior.everyMonths) || 12 } : { type: "none" };
}
const versionOf = (f: Form, curve?: string) => ({
  terms: {
    manualLines: [], nonLeasePerPayment: "0", separateNonLease: true, prepaidBeforeCommencement: "0", incentivesReceived: "0", restorationEstimate: "0", ...f.prior.terms,
    commencementDate: f.start, endDate: f.end, initialDirectCosts: dec(f.idc),
    paymentRule: { rentFreeMonths: 0, ...(f.prior.terms.paymentRule as Rec | undefined), escalation: escalationOf(f), amount: dec(f.payment), frequency: f.frequency, timing: f.timing },
    saleLeaseback: !f.slbOn ? null : f.slbSale
      ? { isSale: true, proceeds: dec(f.slbProceeds), fairValue: dec(f.slbFv), carryingAmount: dec(f.slbCa), ...(f.slbBelowMarket && { rentBelowMarket: true }), ...(f.slbRate.trim() && { carryingRate: dec(f.slbRate) }) }
      : { isSale: false, proceeds: dec(f.slbProceeds), repurchasePrice: dec(f.slbRepurchase) },
  },
  assessment: {
    options: [], purchaseOption: { exists: false, rationale: "", reasonablyCertain: null }, ...f.prior.assessment,
    identifiedAsset: f.identified, rightToControl: f.control, exemption: f.exemption, exemptionRationale: f.exemption === "none" ? "" : f.rationale.trim(),
    ...(f.exemption === "low_value" && f.valueNew.trim() ? { valueWhenNew: f.valueNew.replace(/,/g, "").trim() } : {}), termRationale: f.rationale.trim() || "Contract",
  },
  ...(f.src === "ibr" && curve ? { rate: { value: curve, source: "curve" } } : {}),
});

export function NewLease({ id, step }: { id?: string; step?: StepKey }) {
  const q = useLeaseRaw(id ?? "");
  if (id && q.isLoading) return <Loading />;
  if (id && !q.data) return <Failed error={q.error} retry={() => q.refetch()} />;
  if (q.data && q.data.status !== "draft")
    return <Failed error={new ApiError(409, "lease_conflict", `${q.data.code} is no longer a draft (${q.data.status}). Open it from the register.`)} />;
  // No step in the URL: resume where the draft was left (wizardStep is saved server-side on every step).
  const resume = STEP_KEYS[Math.min(Number(q.data?.wizardStep) || 0, STEP_KEYS.length - 1)];
  return <Wizard key={id ?? "new"} d={q.data} step={id ? (step ?? resume) : "basics"} reload={async () => (await q.refetch()).data} />;
}

function Wizard({ d, step, reload }: { d?: LeaseDetailDto; step: StepKey; reload: () => Promise<LeaseDetailDto | undefined> }) {
  const router = useRouter();
  const qc = useQueryClient();
  const id = d?.id;
  const [f, setF] = useState(() => formOf(d));
  const set = (p: Partial<Form>) => setF((x) => ({ ...x, ...p }));
  const rev = useRef(d?.rev ?? 0);
  const [busy, setBusy] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(d?.updatedAt ? Date.parse(d.updatedAt) : null);
  const [calc, setCalc] = useState<Calc | null>(null);
  const [evidence, setEvidence] = useState<{ name: string; progress: number | null } | null>(() => {
    const doc = d?.docs.find((x) => x.kind === "rate_evidence") ?? d?.docs.at(-1);
    return doc ? { name: doc.name, progress: null } : null;
  });
  const [dupHidden, setDupHidden] = useState(false);
  const [approver, setApprover] = useState("");
  const [note, setNote] = useState("");
  const setup = useLeasesSetup().data;
  // The rulebook in force today: the engine checks again against the version in force at commencement
  const rules = useRulesInUse().data?.rules;
  const ruleParams = (key: string) => (rules?.find((r) => r.key === key)?.params ?? {}) as Rec;
  const shortMonths = Number(ruleParams("short_term_exemption").maxTermMonths ?? 12);
  const lowValue = ruleParams("low_value_exemption");
  const neverLow = Array.isArray(lowValue.neverLowValueClasses) ? (lowValue.neverLowValueClasses as string[]) : ["property", "land", "vehicles"];
  const reviewers = reviewersOf(setup);
  const approverId = approver || reviewers[0]?.id || "";
  const counterparties = useCounterparties().data ?? [];
  const addCp = useAddCounterparty();
  const dups = useDuplicates(id ?? "").data ?? [];
  const datesOk = !!(f.start && f.end && f.end > f.start);
  const ibr = useSuggestedRate(id ?? "", datesOk ? f.start : undefined, datesOk ? f.end : undefined);
  const i = STEP_KEYS.indexOf(step);
  const home = setup?.entity?.currency ?? "";
  const cur = f.currency || home || d?.currency || "USD";
  const foreign = !!home && cur !== home;
  // IAS 21.21-22: a sale and leaseback in another currency keeps the carrying amount in yours, with the rate on the date of sale
  const fxv = (setup?.fx ?? []).filter((v) => v.status === "approved" && (!f.start || v.effectiveFrom <= f.start)).at(-1);
  const fxRates = ((fxv?.data?.rates ?? []) as { currency: string; month: string; average: string }[]);
  const saleRate = foreign && f.start ? fxRates.find((r) => r.currency === cur && r.month === f.start.slice(0, 7))?.average ?? "" : "";
  const ff: Form = foreign && f.slbOn ? { ...f, slbRate: f.slbRate.trim() || String(saleRate) } : { ...f, slbRate: "" };
  const href = (k: StepKey, lid = id) => `/leases/new?id=${lid}&step=${k}`;

  const latest = d && latestVersion(d);
  const shown = calc ?? (latest?.calculated ? { liability: latest.calculated.liability ?? null, rou: latest.calculated.rou ?? null, checksOk: !!latest.calculated.checksOk, computation: null } : null);
  const slbCalc = ((calc?.computation?.segments as Rec[] | undefined)?.[0]?.slb ?? null) as Rec | null;
  // the transfer isn't a sale: what is owed is the loan from the buyer, not a lease
  const loan = f.slbOn && !f.slbSale;
  const rows = (loan ? toLoanRows : toRows)((calc?.computation?.rows as ScheduleRowDto[] | undefined) ?? []);
  const owed = loan ? (rows.length ? rows[0].closing + rows[0].payment - rows[0].interest : null) : shown?.liability == null ? null : num(shown.liability);
  const rateNum = Number(f.override);
  const ibrPct = pct(ibr.data?.value);
  // the curve answers "" when it has no points in this currency (IFRS 16.26 wants the rate in the lease's currency): no rate, not 0%
  const noIbr = !ibr.data?.value ? (ibr.data?.curveVersion != null ? `The company rate curve has no ${cur} rate. Enter your own rate, or ask an admin to add ${cur} points to the curve in Setup` : "No company rate for these dates yet. Enter your own rate, or ask an admin to add one in Setup") : null;
  const rateErr = f.src === "override" && (!f.override.trim() || !Number.isFinite(rateNum) || rateNum <= 0 || rateNum > 30) ? "Enter a rate between 0.01 and 30" : undefined;
  const reasonErr = f.src === "override" && f.reason.trim().length < 10 ? "Give a reason of at least 10 characters" : undefined;
  const evidenceErr = f.src === "override" && !evidence ? "Attach the evidence for the override" : undefined;
  const exempt = f.exemption !== "none";
  const lowErr = f.exemption !== "low_value" ? undefined
    : neverLow.includes(f.cls) ? `${(CLASSES.find(([v]) => v === f.cls)?.[1] ?? f.cls)} is never low value (IFRS 16.B6): a new one is typically not of low value`
    : f.valueNew.trim() && !(num(f.valueNew.replace(/,/g, "")) > 0) ? "Enter the value when new as a number, or leave it empty" : undefined;
  const escNum = Number(f.esc.replace(/,/g, ""));
  const escErr = f.esc.trim() && (!Number.isFinite(escNum) || escNum <= 0 || escNum > 50) ? "Enter a yearly increase between 0.01% and 50%, or leave it empty" : undefined;
  // A normal lease with the company rate available skips the two expert steps (they stay one click away).
  const quick = step === "payments" && !noIbr && f.src === "ibr" && !f.slbOn;
  // IFRS for SMEs 20.32: the sale is recognised and the leaseback's class decides the profit, unless the company can buy
  // the asset back: then it keeps control (23.51) and the price is a loan
  const smes = setup?.book?.framework === "SMES", standard = standardName(setup);
  const slbSale = f.slbSale;
  const amt = (s: string) => num(s.replace(/,/g, ""));
  // an exempt leaseback (IFRS 16.5-6) still needs a rate: what the leaseback is worth decides how much of the gain waits (100(a))
  const slbNeedsRate = f.slbOn && exempt && slbSale && !smes;
  const slbErr = !f.slbOn ? undefined : exempt && !slbSale ? "When the transfer isn't a sale there's no leaseback to exempt: answer No to the short or low value question"
    : !(amt(f.slbProceeds) > 0) ? "Enter the sale price"
    : smes && !slbSale && !(amt(f.slbRepurchase) > 0) ? "Enter the price you can buy it back for"
    : slbSale && !(amt(f.slbFv) > 0) ? "Enter the fair value on the date of sale"
    : slbSale && !(amt(f.slbCa) >= 0 && f.slbCa.trim()) ? "Enter what the asset was in your books for"
    : foreign && slbSale && !(amt(ff.slbRate) > 0) ? `Enter the exchange rate on the date of sale (${home} for one ${cur})` : undefined;
  const caInLease = foreign && amt(ff.slbRate) > 0 ? amt(f.slbCa) / amt(ff.slbRate) : amt(f.slbCa);
  const blocked =
    step === "basics" ? (!f.name.trim() || !f.counterparty.trim() ? "Enter the lease name and the landlord" : !datesOk ? "The end date must be after the start date" : undefined)
    : step === "payments" ? (!(num(f.payment.replace(/,/g, "")) > 0) ? "Enter the rent" : escErr)
    : step === "assessment" ? (lowErr ?? (exempt && !f.rationale.trim() ? "Say why this lease is short or low value" : slbErr))
    : step === "rate" ? (f.src === "ibr" && noIbr && (!exempt || slbNeedsRate) ? noIbr : rateErr || reasonErr || evidenceErr ? "Fix the highlighted fields first" : undefined)
    : step === "calculate" ? (!shown?.checksOk ? "Calculate first" : undefined)
    : undefined;

  /** Run a write with the latest rev; on 409 reload the draft and say so. */
  const write = async <T,>(fn: () => Promise<T>) => {
    setBusy(true);
    try { const r = await fn(); setSavedAt(Date.now()); return r; }
    catch (e) {
      if (e instanceof ApiError && e.status === 409) {
        toast("This draft was changed by someone else. Reloaded the latest version.", 5000);
        const fresh = id ? await reload() : undefined;
        if (fresh) { rev.current = fresh.rev; setF(formOf(fresh)); }
      } else toast(errText(e));
      return undefined;
    } finally { setBusy(false); }
  };
  const counterpartyId = async () => {
    const name = f.counterparty.trim();
    return counterparties.find((k) => k.name.toLowerCase() === name.toLowerCase())?.id ?? (await addCp.mutateAsync({ name })).id;
  };
  const saveBasics = async () => {
    const lease = { name: f.name.trim(), assetClass: f.cls, counterpartyId: await counterpartyId(), location: f.location.trim(), currency: cur };
    if (!id) {
      const c = await createLease(lease);
      rev.current = (await patchLease(c.id, { rev: c.rev, version: versionOf(ff), lease: { wizardStep: 1 } })).rev;
      return c.id;
    }
    rev.current = (await patchLease(id, { rev: rev.current, lease: { ...lease, wizardStep: 1 }, version: versionOf(ff) })).rev;
    return id;
  };
  const saveVersion = async (nextStep: number) => {
    rev.current = (await patchLease(id!, { rev: rev.current, version: versionOf(ff, ibr.data?.value), lease: { wizardStep: nextStep } })).rev;
    if (step === "rate" && f.src === "override") rev.current = (await rateOverride(id!, { rev: rev.current, value: pctToRatio(f.override), reason: f.reason.trim() })).rev;
  };
  const runCalc = () => write(async () => {
    await saveVersion(4);
    const r = await calculate(id!, rev.current);
    rev.current = r.rev;
    setCalc(r);
    if (!r.checksOk) toast("The engine’s checks didn’t pass. Review the inputs.");
  });
  // The calculate step calculates on arrival.
  useEffect(() => { if (step === "calculate" && id) void runCalc(); }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  const next = async () => {
    if (step === "basics") {
      const lid = await write(saveBasics);
      if (lid) { void qc.invalidateQueries({ queryKey: qk.leases.register }); router.replace(href("payments", lid)); }
      return;
    }
    if (step === "calculate") return router.push(href("submit"));
    if (quick) { if (await write(async () => { await saveVersion(4); return true; })) router.push(href("calculate")); return; }
    if (await write(async () => { await saveVersion(i + 1); return true; })) router.push(href(STEP_KEYS[i + 1]));
  };
  const attach = async (file: File) => {
    if (!id) return;
    if (file.size > 25 * 1048576) return toast("Evidence can be up to 25 MB");
    setEvidence({ name: file.name, progress: 0 });
    try {
      const r = await uploadLeaseDocument<{ rev: number }>(id, file, { onProgress: (x) => setEvidence({ name: file.name, progress: x * 100 }) });
      rev.current = r.rev ?? rev.current;
      setEvidence({ name: file.name, progress: null });
    } catch (e) { setEvidence(null); toast(errText(e)); }
  };
  const submit = () => write(async () => {
    rev.current = (await submitLease(id!, { rev: rev.current, approverId, note: note.trim() })).rev;
    await qc.invalidateQueries({ queryKey: qk.leases.all });
    toast(`${d?.code} sent to ${reviewers.find((p) => p.id === approverId)?.name ?? "the approver"}`);
    router.push("/leases?view=pending");
  });
  const evidenceInput = useRef<HTMLInputElement>(null);
  const savedLabel = savedAt ? `Saved ${new Date(savedAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}` : "Not saved yet";
  const pts = rows.filter((_, k) => k % 12 === 0 || k === rows.length - 1).map((r) => ({ label: r.period.replace(/ 20/, " "), value: r.closing }));

  return (
    <div className="mx-auto max-w-[1400px]">
      <header className="flex flex-wrap items-start gap-4">
        <Button variant="icon" href="/leases/add" aria-label="Back to add leases" className="size-10"><ArrowLeft aria-hidden className="size-4" /></Button>
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-[30px] leading-tight tracking-[-0.03em] text-ink">New lease</h1>
          <p className="truncate font-ui text-sm text-body">{d ? `${d.code} · ${f.name || "Untitled"} · ${f.counterparty || "No landlord yet"}` : "Answer a few questions about the lease. We do the accounting; your work saves as you go."}</p>
        </div>
        <span className="flex h-9 items-center gap-2 border border-line-2 px-3 font-mono text-[0.72rem] uppercase"><span aria-hidden className="size-2 bg-blue" />{standard}</span>
        <span className="flex h-9 items-center gap-2 border border-line-2 px-3 font-mono text-[0.72rem] uppercase"><span aria-hidden className="size-2 bg-blue" />Draft · {savedLabel.toLowerCase()}</span>
      </header>

      <div className="mt-5 overflow-x-auto pb-1"><MacroStepper className="min-w-[720px]" steps={LABELS} current={i} /></div>

      {dups.length > 0 && !dupHidden && step !== "submit" && (
        <Banner tone="warning" className="mt-4" onClose={() => setDupHidden(true)} action={<button type="button" onClick={() => setDupHidden(true)} className={linkCls}>Not a duplicate</button>}>
          <b>Possible duplicate:</b> {dups.map((x, k) => <span key={x.id}>{k > 0 && ", "}<Link href={`/leases/${x.id}`} className="text-blue hover:underline">{x.code} · {x.name}</Link></span>)} has the same counterparty and dates.
        </Banner>
      )}

      <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Cell>
          <SectionTitle>{LABELS[i]} <span className="text-body">· step {i + 1} of {LABELS.length}</span></SectionTitle>
          {step === "basics" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Lease name *" hint="A name you'll recognise, like “Kigali head office”"><Input value={f.name} maxLength={200} onChange={(e) => set({ name: e.target.value })} required /></Field>
              <Field label="Landlord *" hint="Who you pay the rent to. Pick one, or type a new name">
                <Input list="lease-counterparties" value={f.counterparty} maxLength={200} onChange={(e) => set({ counterparty: e.target.value })} required />
                <datalist id="lease-counterparties">{counterparties.map((c) => <option key={c.id} value={c.name} />)}</datalist>
              </Field>
              <Field label="What are you renting?"><Select value={f.cls} onChange={(e) => set({ cls: e.target.value })}>{CLASSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select></Field>
              <Field label="Location"><Input value={f.location} maxLength={200} onChange={(e) => set({ location: e.target.value })} /></Field>
              <Field label="Rent is paid in" hint={foreign ? `Calculated in ${cur}, then translated into ${home} at each month-end with the exchange rates in Settings` : "The currency on the invoice"}>
                <Select value={cur} disabled={!!latest && latest.event !== "initial"} onChange={(e) => set({ currency: e.target.value })}>
                  {[...new Set([home, cur, ...CURRENCIES].filter(Boolean))].map((c) => <option key={c} value={c}>{c}{c === home ? " (your currency)" : ""}</option>)}
                </Select>
              </Field>
              <Field label="Start date *" hint="When you can start using it"><DateField value={f.start} onValueChange={(v) => set({ start: v })} /></Field>
              <Field label="End date *" error={f.start && f.end && !datesOk ? "The end date must be after the start date" : undefined}><DateField value={f.end} onValueChange={(v) => set({ end: v })} /></Field>
              <div className="sm:col-span-2"><Checkbox label="We sold this asset to the landlord and are renting it back (sale and leaseback)" checked={f.slbOn} onChange={(e) => set({ slbOn: e.currentTarget.checked })} /></div>
            </div>
          )}
          {step === "payments" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={`Rent per payment (${cur}) *`} hint="The amount on each invoice, before any increase"><Input inputMode="decimal" placeholder="0" value={f.payment} onChange={(e) => set({ payment: e.target.value })} /></Field>
              <Field label="How often do you pay?"><Select value={f.frequency} onChange={(e) => set({ frequency: e.target.value })}><option value="monthly">Every month</option><option value="quarterly">Every 3 months</option><option value="semiannual">Every 6 months</option><option value="annual">Once a year</option></Select></Field>
              <Field label="When is it paid?"><Select value={f.timing} onChange={(e) => set({ timing: e.target.value })}><option value="advance">At the start of each period (in advance)</option><option value="arrears">At the end of each period (in arrears)</option></Select></Field>
              <Field label="Yearly rent increase (%)" hint="Leave empty if the rent stays the same" error={escErr}><Input inputMode="decimal" value={f.esc} aria-invalid={!!escErr} onChange={(e) => set({ esc: e.target.value })} /></Field>
              <Field label={`One-off costs to get the lease (${cur})`} hint="Agent or legal fees you paid. Leave empty if none"><Input inputMode="decimal" value={f.idc} onChange={(e) => set({ idc: e.target.value })} /></Field>
            </div>
          )}
          {step === "assessment" && (
            <div className="grid gap-4">
              <p className="font-ui text-sm text-body">These are already set for a normal lease. Change them only if your accountant advises.</p>
              <Checkbox label="The contract is for a specific asset (this building, this vehicle)" checked={f.identified} onChange={(e) => set({ identified: e.currentTarget.checked })} />
              <Checkbox label="You decide how it's used and get the benefit of using it" checked={f.control} onChange={(e) => set({ control: e.currentTarget.checked })} />
              <Field label="Is it a short or low value lease?"><Select value={f.exemption} onChange={(e) => set({ exemption: e.target.value })}><option value="none">No: a normal lease (most leases)</option><option value="short_term">Short: {shortMonths} months or less, no purchase option</option><option value="low_value">Low value: like a laptop, phone or small furniture</option></Select></Field>
              {f.exemption === "low_value" && (
                <Field label={`Value of the asset when new (${cur})`} error={lowErr}
                  hint={lowValue.referenceAmount && Number(lowValue.referenceAmount) > 0 ? `Judged new, whatever its age (IFRS 16.B3). Above about ${Number(lowValue.referenceAmount).toLocaleString()} ${String(lowValue.referenceCurrency ?? "USD")} it isn't low value` : "Judged new, whatever its age (IFRS 16.B3)"}>
                  <Input inputMode="decimal" value={f.valueNew} onChange={(e) => set({ valueNew: e.target.value })} />
                </Field>
              )}
              <Field label={exempt ? "Why? *" : "Note for the approver"} hint="Shown to the approver"><Textarea rows={3} maxLength={2000} value={f.rationale} onChange={(e) => set({ rationale: e.target.value })} /></Field>
              {f.slbOn && (
                <div className="grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
                  <p className="font-ui text-sm text-body sm:col-span-2">{smes
                    ? "Sale and leaseback (IFRS for SMEs 20.32-20.34). If the leaseback is a finance lease, the profit over the carrying amount is spread over the lease term. If it is an operating lease, the profit at fair value is taken at once and any price above fair value is spread."
                    : "Sale and leaseback. These figures decide the gain and the right-of-use asset (IFRS 16.98-103)."}</p>
                  {!smes && <Field label="Did the buyer take control of the asset?" hint="If you must buy it back, or can choose to, it usually isn't a sale (IFRS 15)" className="sm:col-span-2">
                    <Select value={f.slbSale ? "yes" : "no"} onChange={(e) => set({ slbSale: e.target.value === "yes" })}><option value="yes">Yes: it’s a sale</option><option value="no">No: we keep control or buy it back, so it’s a loan</option></Select>
                  </Field>}
                  {smes && <Field label="Can you buy the asset back?" hint="If you must buy it back, or can choose to, you keep control of it and it isn't a sale (IFRS for SMEs 23.51)" className="sm:col-span-2">
                    <Select value={f.slbSale ? "yes" : "no"} onChange={(e) => set({ slbSale: e.target.value === "yes" })}><option value="yes">No: it’s a sale</option><option value="no">Yes: the asset stays ours and the price is a loan</option></Select>
                  </Field>}
                  <Field label={`Sale price (${cur}) *`} hint="What the buyer paid you"><Input inputMode="decimal" value={f.slbProceeds} onChange={(e) => set({ slbProceeds: e.target.value })} /></Field>
                  {slbSale ? (<>
                    <Field label={`Fair value on the date of sale (${cur}) *`} hint="What the asset was worth. A different price means a loan or prepaid rent"><Input inputMode="decimal" value={f.slbFv} onChange={(e) => set({ slbFv: e.target.value })} /></Field>
                    <Field label={`Carrying amount before the sale (${foreign ? home : cur}) *`} hint={foreign ? `In ${home}, as it is in your books, after depreciation` : "What the asset was in your books for, after depreciation"}><Input inputMode="decimal" value={f.slbCa} onChange={(e) => set({ slbCa: e.target.value })} /></Field>
                    {foreign && (
                      <Field label={`Exchange rate on the date of sale (${home} for 1 ${cur}) *`}
                        hint={saleRate ? `The ${f.start.slice(0, 7)} average from your exchange rates is ${saleRate}. Use the rate on the day if it differs much (IAS 21.21-22)` : `No ${cur} rate for ${f.start.slice(0, 7) || "that month"} in Settings: enter the rate on the day`}>
                        <Input inputMode="decimal" value={f.slbRate} placeholder={String(saleRate)} onChange={(e) => set({ slbRate: e.target.value })} />
                      </Field>
                    )}
                    {smes && amt(f.slbProceeds) > 0 && amt(f.slbProceeds) < amt(f.slbFv) && amt(f.slbProceeds) < caInLease && (
                      <div className="sm:col-span-2"><Checkbox label="The rent is below market to make up for the low price (the loss is then spread with the rent, 20.34)" checked={f.slbBelowMarket} onChange={(e) => set({ slbBelowMarket: e.currentTarget.checked })} /></div>
                    )}
                  </>) : (
                    <Field label={`Repurchase price (${cur})${smes ? " *" : ""}`} hint={smes ? "What you'll pay to buy it back at the end" : "What you'll pay to buy it back at the end. Leave empty if none"}><Input inputMode="decimal" value={f.slbRepurchase} onChange={(e) => set({ slbRepurchase: e.target.value })} /></Field>
                  )}
                </div>
              )}
            </div>
          )}
          {step === "rate" && (
            <div className="grid gap-5">
              <p className="font-ui text-sm text-body">The discount rate turns future rent into what it is worth today. We use your company’s borrowing rate from Setup automatically. Enter your own only if the landlord or your bank gave you one.</p>
              <fieldset>
                <legend className="mb-2 font-mono text-[0.72rem] tracking-[0.06em] uppercase">Rate source</legend>
                <div role="radiogroup" aria-label="Rate source" className="inline-flex border border-line-2">
                  {(["ibr", "override"] as const).map((s) => <button key={s} type="button" role="radio" aria-checked={f.src === s} onClick={() => set({ src: s })} className={cn("h-10 min-w-28 border-r border-line-2 px-4 font-mono text-[0.75rem] uppercase focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue", f.src === s ? "bg-tile text-white" : "hover:bg-fill")}>{s === "ibr" ? "Company rate" : "My own rate"}</button>)}
                  <button type="button" role="radio" aria-checked={false} disabled className="flex h-10 min-w-28 items-center justify-center gap-2 px-4 font-mono text-[0.75rem] text-subtle uppercase">Implicit <Lock aria-hidden className="size-3.5" /></button>
                </div>
                <p className="mt-2 flex items-center gap-1.5 font-ui text-xs text-body"><Info aria-hidden className="size-3.5 text-blue" />The rate implicit in the lease is not supported yet. Use the company rate or your own.</p>
              </fieldset>
              <p className="border border-line bg-fill px-3 py-2 font-mono text-xs">
                {ibr.isLoading ? "Looking up the company rate…" : ibrPct != null ? <>Company borrowing rate (IBR) for {ibr.data!.termYears} years: {ibrPct.toFixed(2)}% · curve v{ibr.data!.curveVersion ?? "-"} · <Link href="/leases/setup" className="text-blue hover:underline">Setup</Link></> : ibr.data?.curveVersion != null ? <>The company rate curve (v{ibr.data.curveVersion}) has no {cur} rate. Add {cur} points in <Link href="/leases/setup" className="text-blue hover:underline">Setup</Link> or use your own rate.</> : <>No company rate for these dates yet. Add a rate curve in <Link href="/leases/setup" className="text-blue hover:underline">Setup</Link> or use an override.</>}
              </p>
              {f.src === "override" && (
                <>
                  <Field label="Your rate *" error={rateErr} hint={rateErr ? undefined : `Monthly ${(rateNum / 12).toFixed(4)}%${ibrPct != null ? ` · differs from IBR by ${(rateNum - ibrPct >= 0 ? "+" : "") + (rateNum - ibrPct).toFixed(2)} pts` : ""}`}>
                    <div className="flex"><Input inputMode="decimal" value={f.override} aria-invalid={!!rateErr} onChange={(e) => set({ override: e.target.value })} className="flex-1 font-mono" /><span className="grid place-items-center border border-l-0 border-line-2 bg-fill px-3 font-mono text-xs">% per year</span></div>
                  </Field>
                  <Field label="Where does this rate come from? *" error={reasonErr} hint="Required · shown to the approver and in the audit trail">
                    <Textarea maxLength={500} value={f.reason} aria-invalid={!!reasonErr} onChange={(e) => set({ reason: e.target.value })} rows={3} />
                  </Field>
                  <Field label="Evidence *" error={evidenceErr}>
                    {evidence ? <FileRow name={evidence.name} state={evidence.progress != null ? "uploading" : "ready"} progress={evidence.progress ?? 100} meta="Lease document" />
                      : <Button onClick={() => evidenceInput.current?.click()}>Attach lessor quote</Button>}
                    <input ref={evidenceInput} type="file" hidden accept=".pdf,.png,.jpg,.jpeg,.docx,.xlsx" onChange={(e) => { const x = e.target.files?.[0]; if (x) void attach(x); e.target.value = ""; }} />
                  </Field>
                </>
              )}
            </div>
          )}
          {step === "calculate" && (
            busy && !calc ? <p className="font-ui text-sm text-body" aria-live="polite">The engine is calculating the schedule…</p>
            : rows.length ? (
              <div className="grid grid-cols-1 gap-4">
                {slbCalc && <SaleLeaseback s={slbCalc} cur={cur} home={home} smes={smes} />}
                {slbCalc?.isSale !== false && <Plain rows={rows} cur={cur} liability={shown?.liability} rou={shown?.rou} />}
                <p className="font-ui text-xs text-body">Accountant or auditor? <Link href={href("assessment")} className={linkCls}>Review the expert checks</Link> or the <Link href={href("rate")} className={linkCls}>discount rate</Link>.</p>
                <div className="-mx-5"><ScheduleTable rows={rows} loan={loan} pageSize={12} openFirst={false} note={calc?.checksOk ? "All checks passed" : "Checks failed: review the inputs"} /></div>
              </div>
            )
            : <div className="grid gap-3">{slbCalc?.exempt ? <SaleLeaseback s={slbCalc} cur={cur} home={home} kind={f.exemption === "low_value" ? "low value" : "short-term"} /> : <p className="font-ui text-sm text-body">{smes && calc?.checksOk ? "This is an operating lease (IFRS for SMEs 20.15). The rent is an expense, normally spread evenly over the lease, and nothing goes on your balance sheet." : exempt ? "Exempt leases have no liability or ROU asset; payments are expensed." : "No schedule yet."}</p>}<Button onClick={() => void runCalc()} loading={busy} className="self-start">Calculate again</Button></div>
          )}
          {step === "submit" && (
            <div className="grid gap-4">
              <p className="font-ui text-sm text-body">The approver checks {d?.code} and approves it, or sends it back with comments. Once approved, the monthly figures and journals are produced for you.</p>
              <Field label="Who approves it?">
                <Select value={approverId} onChange={(e) => setApprover(e.target.value)}>{reviewers.length ? reviewers.map((p) => <option key={p.id} value={p.id}>{p.name} · {p.role}</option>) : <option value="">No reviewer available</option>}</Select>
              </Field>
              <Field label="Note to the approver"><Textarea rows={2} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
            </div>
          )}
        </Cell>

        <Cell className="bg-wash/40" title="What this lease means for you" right={<span className="font-mono text-[0.66rem] uppercase">{shown ? (shown.checksOk ? "Checks passed" : "Checks failed") : "Not calculated yet"}</span>}>
          <div aria-live="polite" className="grid gap-3">
            <div><p className="font-ui text-sm text-ink">What you owe today <span className="text-body">({loan ? "loan from the buyer" : "lease liability"})</span></p><p className="bg-wash px-3 py-1 font-mono text-2xl tabular-nums">{cur} {fmt(owed)}</p></div>
            {loan ? <p className="font-ui text-sm text-body">There’s no right-of-use asset: the asset you own stays in your books.</p> : <div><p className="font-ui text-sm text-ink">Your right to use the asset <span className="text-body">(right-of-use asset)</span></p><p className="bg-wash px-3 py-1 font-mono text-2xl tabular-nums">{cur} {fmt(shown?.rou == null ? null : num(shown.rou))}</p>{f.idc && <p className="mt-1 font-mono text-xs">includes one-off costs of {fmt(num(dec(f.idc)))}</p>}</div>}
          </div>
          <dl className="mt-4 divide-y divide-line border-y border-line font-mono text-[0.75rem] uppercase">
            {[["Dates", datesOk ? `${f.start} → ${f.end}` : "-"], ["Rent", f.payment ? `${fmt(num(dec(f.payment)))} ${f.frequency}, ${f.timing === "advance" ? "in advance" : "in arrears"}${f.esc.trim() ? `, +${f.esc.trim()}% a year` : ""}` : "-"], loan ? ["Rate of the loan", slbCalc ? `${(num(str(slbCalc.rate) || "0") * 100).toFixed(2)}%` : "-"] : ["Discount rate", f.src === "override" ? (f.override ? `${f.override}% (your own)` : "-") : ibrPct != null ? `${ibrPct.toFixed(2)}% (company rate)` : "-"]].map(([k, v]) => <div key={k} className="flex justify-between gap-3 py-1.5"><dt>{k}</dt><dd className="truncate tabular-nums">{v}</dd></div>)}
          </dl>
          {pts.length > 1 && <><p className="mt-4 font-ui text-sm text-ink">How what you owe goes down</p><LineChart title="What you owe over the lease" height={140} format={(v) => fmtCompact(v)} data={pts} /></>}
          <p className="mt-3 font-ui text-xs text-body">Figures follow {standard} and appear once you reach Results.</p>
        </Cell>
      </div>

      <footer className="sticky bottom-0 z-20 -mx-4 -mb-4 mt-6 flex flex-wrap items-center gap-3 border-t border-line bg-white px-4 py-3 lg:-mx-6 lg:-mb-6 lg:px-6">
        <span className="font-mono text-[0.7rem] tracking-[0.05em] text-body uppercase">{savedLabel} · saves on each step</span>
        <span className="ml-auto" />
        <Button variant="ghost" href="/leases">{id ? "Save and close" : "Cancel"}</Button>
        {i > 0 && <Button href={href(STEP_KEYS[i - 1])}><ArrowLeft aria-hidden className="size-3.5" />Back</Button>}
        {i < STEP_KEYS.length - 1
          ? <Button variant="primary" loading={busy} disabledReason={blocked} onClick={() => void next()}>Next: {quick ? "See results" : LABELS[i + 1]} <ArrowRight aria-hidden className="size-3.5" /></Button>
          : <Button variant="primary" loading={busy} disabledReason={!approverId ? "Ask an administrator to give someone the Lease reviewer role" : !shown?.checksOk ? "Calculate first" : undefined} onClick={() => void submit()}>Send for approval</Button>}
      </footer>
    </div>
  );
}

/** The result in sentences, for people who don't work with IFRS 16 every day. */
/** What a sale and leaseback did, in words, from the engine's segment 0. */
function SaleLeaseback({ s, cur, home, kind, smes }: { s: Rec; cur: string; home: string; kind?: string; smes?: boolean }) {
  const n = (k: string) => num(str(s[k]) || "0"), m = (k: string) => `${cur} ${fmt(Math.abs(n(k)))}`;
  const booksAt = str(s.carryingFunctional) && home && home !== cur ? <>{home} {fmt(n("carryingFunctional"))} ({m("carryingAmount")} at {str(s.carryingRate)} {home} for one {cur} on the date of sale)</> : m("carryingAmount");
  if (s.exempt) return (
    <div className="grid gap-2 border border-line bg-wash/40 p-4 font-ui text-sm text-ink">
      <p>You sold the asset for <b>{m("proceeds")}</b>. It was worth {m("fairValue")} and was in your books at {booksAt}.</p>
      <p>The leaseback is <b>{kind ?? "exempt"}</b>, so there’s no lease liability or right-of-use asset: the rent is an expense, spread evenly over the leaseback (IFRS 16.6).</p>
      <p>The {n("gain") < 0 ? "loss" : "gain"} you recognise now is <b>{m("gain")}</b>, only on the rights you passed to the buyer (IFRS 16.100(a)).{" "}
        {n("deferred") > 0 ? <>The other <b>{m("deferred")}</b> relates to the rights you kept: it waits, and reduces the rent expense over the leaseback.</>
          : n("deferred") < 0 ? <><b>{m("deferred")}</b> relating to the rights you kept{n("prepayment") > 0 ? " and the rent paid in advance" : ""} is added to the rent expense over the leaseback.</> : null}</p>
      {n("financing") > 0 && <p>The price was {m("financing")} above fair value. That’s a <b>loan from the buyer</b>, repaid out of the rent with interest (IFRS 16.101(b)).</p>}
      {n("prepayment") > 0 && <p>The price was {m("prepayment")} below fair value. That’s <b>rent paid in advance</b>, expensed with the rent (IFRS 16.101(a)).</p>}
    </div>
  );
  if (s.isSale === false) return (
    <div className="grid gap-2 border border-line bg-wash/40 p-4 font-ui text-sm text-ink">
      <p>{smes ? "You can buy the asset back, so you keep control of it and" : "The buyer doesn’t take control, so"} this <b>isn’t a sale</b> ({smes ? "IFRS for SMEs 23.51" : "IFRS 16.103"}). The asset stays in your books and the <b>{m("proceeds")}</b> you received is a <b>loan</b>, repaid by the rent and any repurchase price at an effective rate of <b>{(n("rate") * 100).toFixed(2)}%</b>.</p>
      <p>There’s no lease liability or right-of-use asset: Komputy books the loan, its interest and its repayments.</p>
    </div>
  );
  return (
    <div className="grid gap-2 border border-line bg-wash/40 p-4 font-ui text-sm text-ink">
      <p>You sold the asset for <b>{m("proceeds")}</b>. It was worth {m("fairValue")} and was in your books at {booksAt}.</p>
      <p>You keep a right-of-use asset of <b>{m("rou")}</b>: the part of the old carrying amount that the leaseback keeps. The {n("gain") < 0 ? "loss" : "gain"} you recognise now is <b>{m("gain")}</b>, only on the rights you passed to the buyer (IFRS 16.100(a)).</p>
      {n("financing") > 0 && <p>The price was {m("financing")} above fair value. That’s a <b>loan from the buyer</b>, repaid out of the rent: part of each payment repays it with interest instead of reducing the lease (IFRS 16.101(b)).</p>}
      {n("prepayment") > 0 && <p>The price was {m("prepayment")} below fair value. That’s <b>rent paid in advance</b>, so it’s part of the right-of-use asset (IFRS 16.101(a)).</p>}
    </div>
  );
}

function Plain({ rows, cur, liability, rou }: { rows: { payment: number; interest: number; dep: number }[]; cur: string; liability?: string | null; rou?: string | null }) {
  const total = rows.reduce((a, r) => a + r.payment, 0);
  const interest = rows.reduce((a, r) => a + r.interest, 0);
  const firstYear = rows.slice(0, 12).reduce((a, r) => a + r.interest + r.dep, 0);
  const years = Math.round((rows.length / 12) * 10) / 10;
  const L = liability == null ? null : num(liability), R = rou == null ? null : num(rou);
  return (
    <div className="grid gap-2 border border-line bg-wash/40 p-4 font-ui text-sm text-ink">
      <p>Over about {years} years you will pay <b>{cur} {fmt(total)}</b> in rent.</p>
      {L != null && <p>Today that rent is worth <b>{cur} {fmt(L)}</b>. This goes on your balance sheet as <b>what you owe</b> (lease liability){R != null && <>, with a matching asset of <b>{cur} {fmt(R)}</b> for your right to use it</>}.</p>}
      <p>The difference, {cur} {fmt(interest)}, is interest you recognise over the lease. In the first year the lease costs you about <b>{cur} {fmt(firstYear)}</b> in your profit and loss (interest plus depreciation).</p>
    </div>
  );
}
