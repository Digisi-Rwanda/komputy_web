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
import { latestVersion, num, pct, pctToRatio, toRows, type Calc, type LeaseDetailDto, type ScheduleRowDto } from "@/lib/app/adapters/leases";
import {
  calculate, createLease, errText, patchLease, rateOverride, reviewersOf, submitLease, useCounterparties, useDuplicates, useLeaseRaw, useLeasesSetup, useSuggestedRate, useAddCounterparty,
} from "@/lib/hooks/leases";
import { Cell, Failed, Loading, SectionTitle, fmt, linkCls } from "./parts";
import { ScheduleTable } from "./Schedule";

export const STEP_KEYS = ["basics", "payments", "assessment", "rate", "calculate", "submit"] as const;
export type StepKey = (typeof STEP_KEYS)[number];
const LABELS = ["Basics", "Payments", "Assessment", "Rate", "Calculate", "Submit"];
const CLASSES = [["property", "Property"], ["vehicles", "Vehicles"], ["equipment", "Equipment"], ["it", "IT equipment"], ["land", "Land"]] as const;
type Rec = Record<string, unknown>;
const str = (x: unknown) => (x == null ? "" : String(x));
const dec = (s: string) => s.replace(/,/g, "").trim() || "0";

/** Form state from the server draft (latest version's terms and assessment). */
function formOf(d?: LeaseDetailDto) {
  const v = d && latestVersion(d), t = (v?.terms ?? {}) as Rec, a = (v?.assessment ?? {}) as Rec, rule = (t.paymentRule ?? {}) as Rec;
  return {
    name: d?.name ?? "", counterparty: d?.counterparty ?? "", cls: d?.assetClass || "property", location: d?.location ?? "",
    start: str(t.commencementDate), end: str(t.endDate), payment: str(rule.amount), frequency: str(rule.frequency) || "monthly", timing: rule.timing === "advance" ? "advance" : "arrears",
    idc: str(t.initialDirectCosts).replace(/^0$/, ""),
    identified: a.identifiedAsset !== false, control: a.rightToControl !== false, exemption: str(a.exemption) || "none", rationale: str(a.termRationale),
    src: v?.rate?.source === "override" ? "override" : "ibr", override: v?.rate?.source === "override" && v.rate.value ? String(pct(v.rate.value)) : "", reason: v?.rate?.source === "override" ? str(v.rate.reason) : "",
    prior: { terms: t, assessment: a },
  };
}
type Form = ReturnType<typeof formOf>;
const versionOf = (f: Form, curve?: string) => ({
  terms: {
    manualLines: [], nonLeasePerPayment: "0", separateNonLease: true, prepaidBeforeCommencement: "0", incentivesReceived: "0", restorationEstimate: "0", ...f.prior.terms,
    commencementDate: f.start, endDate: f.end, initialDirectCosts: dec(f.idc),
    paymentRule: { escalation: { type: "none" }, rentFreeMonths: 0, ...(f.prior.terms.paymentRule as Rec | undefined), amount: dec(f.payment), frequency: f.frequency, timing: f.timing },
  },
  assessment: {
    options: [], purchaseOption: { exists: false, rationale: "", reasonablyCertain: null }, ...f.prior.assessment,
    identifiedAsset: f.identified, rightToControl: f.control, exemption: f.exemption, exemptionRationale: f.exemption === "none" ? "" : f.rationale.trim(), termRationale: f.rationale.trim() || "Contract",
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
  const reviewers = reviewersOf(setup);
  const approverId = approver || reviewers[0]?.id || "";
  const counterparties = useCounterparties().data ?? [];
  const addCp = useAddCounterparty();
  const dups = useDuplicates(id ?? "").data ?? [];
  const datesOk = !!(f.start && f.end && f.end > f.start);
  const ibr = useSuggestedRate(id ?? "", datesOk ? f.start : undefined, datesOk ? f.end : undefined);
  const i = STEP_KEYS.indexOf(step);
  const cur = setup?.entity?.currency ?? d?.currency ?? "USD";
  const href = (k: StepKey, lid = id) => `/leases/new?id=${lid}&step=${k}`;

  const latest = d && latestVersion(d);
  const shown = calc ?? (latest?.calculated ? { liability: latest.calculated.liability ?? null, rou: latest.calculated.rou ?? null, checksOk: !!latest.calculated.checksOk, computation: null } : null);
  const rows = toRows(((calc?.computation?.rows as ScheduleRowDto[] | undefined) ?? []));
  const rateNum = Number(f.override);
  const ibrPct = pct(ibr.data?.value);
  const rateErr = f.src === "override" && (!f.override.trim() || !Number.isFinite(rateNum) || rateNum <= 0 || rateNum > 30) ? "Enter a rate between 0.01 and 30" : undefined;
  const reasonErr = f.src === "override" && f.reason.trim().length < 10 ? "Give a reason of at least 10 characters" : undefined;
  const evidenceErr = f.src === "override" && !evidence ? "Attach the evidence for the override" : undefined;
  const exempt = f.exemption !== "none";
  const blocked =
    step === "basics" ? (!f.name.trim() || !f.counterparty.trim() ? "Enter the lease name and counterparty" : !datesOk ? "End date must be after commencement" : undefined)
    : step === "payments" ? (!(num(f.payment.replace(/,/g, "")) > 0) ? "Enter the payment amount" : undefined)
    : step === "assessment" ? (exempt && !f.rationale.trim() ? "Explain the exemption" : undefined)
    : step === "rate" ? (f.src === "ibr" && !ibr.data && !exempt ? "No IBR for these dates. Use an override or add a rate curve in setup" : rateErr || reasonErr || evidenceErr ? "Fix the highlighted fields first" : undefined)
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
    const lease = { name: f.name.trim(), assetClass: f.cls, counterpartyId: await counterpartyId(), location: f.location.trim() };
    if (!id) {
      const c = await createLease(lease);
      rev.current = (await patchLease(c.id, { rev: c.rev, version: versionOf(f), lease: { wizardStep: 1 } })).rev;
      return c.id;
    }
    rev.current = (await patchLease(id, { rev: rev.current, lease: { ...lease, wizardStep: 1 }, version: versionOf(f) })).rev;
    return id;
  };
  const saveVersion = async (nextStep: number) => {
    rev.current = (await patchLease(id!, { rev: rev.current, version: versionOf(f, ibr.data?.value), lease: { wizardStep: nextStep } })).rev;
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
    router.push("/leases/register?view=pending");
  });
  const evidenceInput = useRef<HTMLInputElement>(null);
  const savedLabel = savedAt ? `Saved ${new Date(savedAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}` : "Not saved yet";
  const pts = rows.filter((_, k) => k % 12 === 0 || k === rows.length - 1).map((r) => ({ label: r.period.replace(/ 20/, " "), value: r.closing }));

  return (
    <div className="mx-auto max-w-[1400px]">
      <header className="flex flex-wrap items-start gap-4">
        <Button variant="icon" href="/leases/register" aria-label="Back to register" className="size-10"><ArrowLeft aria-hidden className="size-4" /></Button>
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-[30px] leading-tight tracking-[-0.03em] text-ink">New lease</h1>
          <p className="truncate font-ui text-sm text-body">{d ? `${d.code} · ${f.name || "Untitled"} · ${f.counterparty || "No counterparty"}` : "Start with the basics; the draft saves when you continue."}</p>
        </div>
        <span className="flex h-9 items-center gap-2 border border-line-2 px-3 font-mono text-[0.72rem] uppercase"><span aria-hidden className="size-2 bg-blue" />IFRS 16</span>
        <span className="flex h-9 items-center gap-2 border border-line-2 px-3 font-mono text-[0.72rem] uppercase"><span aria-hidden className="size-2 bg-blue" />Draft · {savedLabel.toLowerCase()}</span>
      </header>

      <div className="mt-5 overflow-x-auto pb-1"><MacroStepper className="min-w-[720px]" steps={LABELS} current={i} /></div>

      {dups.length > 0 && !dupHidden && step !== "submit" && (
        <Banner tone="warning" className="mt-4" onClose={() => setDupHidden(true)} action={<button type="button" onClick={() => setDupHidden(true)} className={linkCls}>Not a duplicate</button>}>
          <b>Possible duplicate:</b> {dups.map((x, k) => <span key={x.id}>{k > 0 && ", "}<Link href={`/leases/${x.id}`} className="text-blue hover:underline">{x.code} · {x.name}</Link></span>)} has the same counterparty and dates.
        </Banner>
      )}

      <div className="mt-4 grid gap-3 lg:grid-cols-[1.4fr_1fr]">
        <Cell>
          <SectionTitle>{LABELS[i]} <span className="text-body">· step {i + 1} of {LABELS.length}</span></SectionTitle>
          {step === "basics" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Lease name *"><Input value={f.name} maxLength={200} onChange={(e) => set({ name: e.target.value })} required /></Field>
              <Field label="Counterparty *" hint="Pick one, or type a new name to add it">
                <Input list="lease-counterparties" value={f.counterparty} maxLength={200} onChange={(e) => set({ counterparty: e.target.value })} required />
                <datalist id="lease-counterparties">{counterparties.map((c) => <option key={c.id} value={c.name} />)}</datalist>
              </Field>
              <Field label="Class"><Select value={f.cls} onChange={(e) => set({ cls: e.target.value })}>{CLASSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select></Field>
              <Field label="Location"><Input value={f.location} maxLength={200} onChange={(e) => set({ location: e.target.value })} /></Field>
              <Field label="Commencement *"><DateField value={f.start} onValueChange={(v) => set({ start: v })} /></Field>
              <Field label="End *" error={f.start && f.end && !datesOk ? "End date must be after commencement" : undefined}><DateField value={f.end} onValueChange={(v) => set({ end: v })} /></Field>
            </div>
          )}
          {step === "payments" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={`Payment per period (${cur}) *`}><Input inputMode="decimal" value={f.payment} onChange={(e) => set({ payment: e.target.value })} /></Field>
              <Field label="Frequency"><Select value={f.frequency} onChange={(e) => set({ frequency: e.target.value })}><option value="monthly">Monthly</option><option value="quarterly">Quarterly</option><option value="annual">Annual</option></Select></Field>
              <Field label="Timing"><Select value={f.timing} onChange={(e) => set({ timing: e.target.value })}><option value="arrears">In arrears</option><option value="advance">In advance</option></Select></Field>
              <Field label={`Initial direct costs (${cur})`} hint="Added to the ROU asset, not the liability"><Input inputMode="decimal" value={f.idc} onChange={(e) => set({ idc: e.target.value })} /></Field>
            </div>
          )}
          {step === "assessment" && (
            <div className="grid gap-4">
              <Checkbox label="There is an identified asset" checked={f.identified} onChange={(e) => set({ identified: e.currentTarget.checked })} />
              <Checkbox label="We direct the use and get substantially all the benefits" checked={f.control} onChange={(e) => set({ control: e.currentTarget.checked })} />
              <Field label="Recognition exemption"><Select value={f.exemption} onChange={(e) => set({ exemption: e.target.value })}><option value="none">None: recognise on balance sheet</option><option value="short-term">Short term (12 months or less)</option><option value="low-value">Low value</option></Select></Field>
              <Field label={exempt ? "Rationale *" : "Term rationale"} hint="Shown to the approver"><Textarea rows={3} maxLength={2000} value={f.rationale} onChange={(e) => set({ rationale: e.target.value })} /></Field>
            </div>
          )}
          {step === "rate" && (
            <div className="grid gap-5">
              <p className="font-ui text-sm text-body">IFRS 16 uses the rate implicit in the lease if you can determine it, otherwise your incremental borrowing rate.</p>
              <fieldset>
                <legend className="mb-2 font-mono text-[0.72rem] tracking-[0.06em] uppercase">Rate source</legend>
                <div role="radiogroup" aria-label="Rate source" className="inline-flex border border-line-2">
                  {(["ibr", "override"] as const).map((s) => <button key={s} type="button" role="radio" aria-checked={f.src === s} onClick={() => set({ src: s })} className={cn("h-10 min-w-28 border-r border-line-2 px-4 font-mono text-[0.75rem] uppercase focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue", f.src === s ? "bg-tile text-white" : "hover:bg-fill")}>{s === "ibr" ? "IBR" : "Override"}</button>)}
                  <button type="button" role="radio" aria-checked={false} disabled className="flex h-10 min-w-28 items-center justify-center gap-2 px-4 font-mono text-[0.75rem] text-subtle uppercase">Implicit <Lock aria-hidden className="size-3.5" /></button>
                </div>
                <p className="mt-2 flex items-center gap-1.5 font-ui text-xs text-body"><Info aria-hidden className="size-3.5 text-blue" />Implicit rate is not supported yet. Use IBR or override.</p>
              </fieldset>
              <p className="border border-line bg-fill px-3 py-2 font-mono text-xs">
                {ibr.isLoading ? "Looking up the workspace IBR…" : ibrPct != null ? <>Workspace IBR for {ibr.data!.termYears} years: {ibrPct.toFixed(2)}% · curve v{ibr.data!.curveVersion ?? "-"} · <Link href="/leases/setup" className="text-blue hover:underline">Setup</Link></> : <>No IBR for these dates. Add a rate curve in <Link href="/leases/setup" className="text-blue hover:underline">Setup</Link> or use an override.</>}
              </p>
              {f.src === "override" && (
                <>
                  <Field label="Override rate *" error={rateErr} hint={rateErr ? undefined : `Monthly ${(rateNum / 12).toFixed(4)}%${ibrPct != null ? ` · differs from IBR by ${(rateNum - ibrPct >= 0 ? "+" : "") + (rateNum - ibrPct).toFixed(2)} pts` : ""}`}>
                    <div className="flex"><Input inputMode="decimal" value={f.override} aria-invalid={!!rateErr} onChange={(e) => set({ override: e.target.value })} className="flex-1 font-mono" /><span className="grid place-items-center border border-l-0 border-line-2 bg-fill px-3 font-mono text-xs">% per year</span></div>
                  </Field>
                  <Field label="Reason for override *" error={reasonErr} hint="Required · shown to the approver and in the audit trail">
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
            : rows.length ? <div className="-mx-5"><ScheduleTable rows={rows} pageSize={12} openFirst={false} note={calc?.checksOk ? "Engine checks passed" : "Engine checks failed"} /></div>
            : <div className="grid gap-3"><p className="font-ui text-sm text-body">{exempt ? "Exempt leases have no liability or ROU asset; payments are expensed." : "No schedule yet."}</p><Button onClick={() => void runCalc()} loading={busy} className="self-start">Calculate again</Button></div>
          )}
          {step === "submit" && (
            <div className="grid gap-4">
              <p className="font-ui text-sm text-body">Submitting sends {d?.code} for approval. The approver can approve it or return it with comments.</p>
              <Field label="Approver">
                <Select value={approverId} onChange={(e) => setApprover(e.target.value)}>{reviewers.length ? reviewers.map((p) => <option key={p.id} value={p.id}>{p.name} · {p.role}</option>) : <option value="">No reviewer available</option>}</Select>
              </Field>
              <Field label="Note to the approver"><Textarea rows={2} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
            </div>
          )}
        </Cell>

        <Cell className="bg-wash/40" title="Engine result" right={<span className="font-mono text-[0.66rem] uppercase">{shown ? (shown.checksOk ? "Checks passed" : "Checks failed") : "Not calculated"}</span>}>
          <div aria-live="polite" className="grid gap-3">
            <div><p className="font-ui text-sm text-ink">Initial lease liability</p><p className="bg-wash px-3 py-1 font-mono text-2xl tabular-nums">{cur} {fmt(shown?.liability == null ? null : num(shown.liability))}</p></div>
            <div><p className="font-ui text-sm text-ink">Right-of-use asset</p><p className="bg-wash px-3 py-1 font-mono text-2xl tabular-nums">{cur} {fmt(shown?.rou == null ? null : num(shown.rou))}</p>{f.idc && <p className="mt-1 font-mono text-xs">incl. initial direct costs {fmt(num(dec(f.idc)))}</p>}</div>
          </div>
          <dl className="mt-4 divide-y divide-line border-y border-line font-mono text-[0.75rem] uppercase">
            {[["Term", datesOk ? `${f.start} → ${f.end}` : "-"], ["Payment", f.payment ? `${fmt(num(dec(f.payment)))} ${f.frequency}, ${f.timing === "advance" ? "in advance" : "in arrears"}` : "-"], ["Rate", f.src === "override" ? (f.override ? `${f.override}% override` : "-") : ibrPct != null ? `${ibrPct.toFixed(2)}% IBR` : "-"]].map(([k, v]) => <div key={k} className="flex justify-between gap-3 py-1.5"><dt>{k}</dt><dd className="truncate tabular-nums">{v}</dd></div>)}
          </dl>
          {pts.length > 1 && <><p className="mt-4 font-ui text-sm text-ink">Liability rundown</p><LineChart title="Draft liability rundown" height={140} format={(v) => fmtCompact(v)} data={pts} /></>}
          <p className="mt-3 font-ui text-xs text-body">Every figure comes from the IFRS 16 engine when you reach the Calculate step.</p>
        </Cell>
      </div>

      <footer className="sticky bottom-0 z-20 -mx-4 -mb-4 mt-6 flex flex-wrap items-center gap-3 border-t border-line bg-white px-4 py-3 lg:-mx-6 lg:-mb-6 lg:px-6">
        <span className="font-mono text-[0.7rem] tracking-[0.05em] text-body uppercase">{savedLabel} · saves on each step</span>
        <span className="ml-auto" />
        <Button variant="ghost" href="/leases/register">{id ? "Save and close" : "Cancel"}</Button>
        {i > 0 && <Button href={href(STEP_KEYS[i - 1])}><ArrowLeft aria-hidden className="size-3.5" />Back</Button>}
        {i < STEP_KEYS.length - 1
          ? <Button variant="primary" loading={busy} disabledReason={blocked} onClick={() => void next()}>Next: {LABELS[i + 1]} <ArrowRight aria-hidden className="size-3.5" /></Button>
          : <Button variant="primary" loading={busy} disabledReason={!approverId ? "Ask an administrator to give someone the Lease reviewer role" : !shown?.checksOk ? "Calculate first" : undefined} onClick={() => void submit()}>Submit for approval</Button>}
      </footer>
    </div>
  );
}
