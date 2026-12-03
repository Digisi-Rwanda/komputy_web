"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, CheckCircle2, FileText } from "lucide-react";
import { toast } from "sonner";
import { Banner } from "@/components/blocks/dashboard/banner";
import { MiniAreaChart } from "@/components/charts/mini-area-chart";
import { PageShell } from "@/components/komputy/shared/page-shell";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup } from "@/components/ui/toggle-group";
import { api } from "@/lib/api/client";
import { termMonths, type Frequency } from "@/lib/lease";
import { moneyFromDecimal as money, percentFromDecimal } from "@/lib/format";
import { pctToRatio, useCounterparties, useSuggestedRate, type Calc, type LeaseDetail, type ScheduleRow } from "@/lib/leases/register";
import { reviewersOf, useLeasesSetup } from "@/lib/leases/setup";
import { qk } from "@/lib/query/keys";
import { cn } from "@/lib/utils";
import { LeaseChart, yearDate } from "./lease-chart";
import { ASSET_CLASSES, DataGrid, Field, LinkButton } from "./lease-ui";

export const LEASE_STEPS = [
  "contract",
  "terms",
  "payments",
  "rate",
  "judgements",
  "preview",
  "submit",
] as const;
const LABEL = [
  "Contract",
  "Terms & dates",
  "Payments",
  "Rate",
  "Judgements",
  "Preview",
  "Submit",
];
const INIT = {
  name: "",
  counterparty: "",
  cls: "property",
  location: "",
  ref: "",
  start: "",
  end: "",
  payment: "",
  frequency: "annual" as Frequency,
  timing: "arrears" as "arrears" | "advance",
  idc: "",
  incentives: "",
  restoration: "",
  rateMode: "curve",
  override: "",
  justification: "",
  /** "<ratio>|<reason>" last sent to /rate-override, so autosave doesn't re-post (and re-audit) an unchanged override. */
  ratePosted: "",
  renewal: false,
  termination: false,
  purchase: false,
  dupDismissed: false,
  judgements: {
    identified: "yes",
    direct: "yes",
    renewal: "no",
    short: "no",
    low: "no",
  } as Record<string, string>,
  rationale: "",
  reviewer: "",
  note: "",
  // Server draft: created on leaving the contract step, then patched on every change.
  id: "",
  rev: 0,
  code: "",
  /** Version terms/assessment a prefilled draft arrived with; kept under the form's values so autosave doesn't drop step rents or option details. */
  prior: null as null | { terms: Record<string, unknown>; assessment: Record<string, unknown> },
};
// The draft survives step-to-step navigation (each step is a route) until submitted.
let DRAFT: typeof INIT | null = null;
let SUBMITTED: string | null = null;
let CALC: Calc | null = null;
/** Field sources of a draft created from lease intake (contract or sheet). */
let SRC: NonNullable<LeaseDetail["intakeSource"]> | null = null;
type Rec = Record<string, unknown>;
const str = (x: unknown) => (x == null ? "" : String(x));

/** Prime the wizard with a draft created by lease intake (POST intake/items/:id/draft). */
export function primeDraft(d: LeaseDetail) {
  const ver = [...d.versions].sort((a, b) => b.n - a.n)[0];
  const t = (ver?.terms ?? {}) as Rec, a = (ver?.assessment ?? {}) as Rec, rule = (t.paymentRule ?? {}) as Rec;
  const opts = (a.options ?? []) as Rec[], ex = str(a.exemption), rate = ver?.rate;
  const manual = rate?.source === "override" && rate.value;
  SRC = d.intakeSource ?? null;
  SUBMITTED = null;
  CALC = null;
  DRAFT = {
    ...INIT,
    id: d.id, rev: d.rev, code: d.code, name: d.name, counterparty: d.counterparty, cls: d.assetClass || INIT.cls, location: d.location, ref: d.costCentre ?? "",
    start: str(t.commencementDate), end: str(t.endDate), payment: str(rule.amount), frequency: (["annual", "quarterly", "monthly"].includes(str(rule.frequency)) ? rule.frequency : INIT.frequency) as Frequency,
    timing: rule.timing === "advance" ? "advance" : "arrears", idc: str(t.initialDirectCosts).replace(/^0$/, ""), incentives: str(t.incentivesReceived).replace(/^0$/, ""), restoration: str(t.restorationEstimate).replace(/^0$/, ""),
    rateMode: manual ? "manual" : "curve", override: manual ? String(Number(rate.value) * 100) : "", justification: manual ? str(rate.reason) : "",
    renewal: opts.some((o) => (o.kind ?? o.type) === "extension" || o.type === "renewal"), termination: opts.some((o) => (o.kind ?? o.type) === "termination"), purchase: Boolean((a.purchaseOption as Rec | undefined)?.exists),
    judgements: { ...INIT.judgements, renewal: opts.some((o) => ((o.kind ?? o.type) === "extension" || o.type === "renewal") && o.reasonablyCertain) ? "yes" : "no", short: ex === "short-term" ? "yes" : "no", low: ex === "low-value" ? "yes" : "no" },
    rationale: str(a.termRationale), dupDismissed: true, prior: { terms: t, assessment: a },
  };
}
// Wizard field -> intake FieldKey, for the "from contract p.N" chips.
const SRC_KEY: Record<string, string> = {
  name: "name", counterparty: "lessor", cls: "asset_class", location: "location", ref: "cost_centre", start: "commencement_date", end: "end_date", payment: "payments",
  frequency: "frequency", timing: "timing", idc: "initial_direct_costs", incentives: "incentives", restoration: "restoration_estimate", override: "discount_rate_pct",
};
function SrcChip({ k }: { k: string }) {
  const f = SRC?.fields[SRC_KEY[k] ?? k];
  if (!f || f.source === "user") return null;
  const text = f.source === "sheet" ? "from spreadsheet" : f.page ? `from contract p.${f.page}` : "from contract";
  return <span title={f.quote} className="ml-1.5 inline-flex items-center rounded-full bg-brand-50 px-1.5 py-px text-[10px] font-medium text-brand-800 ring-1 ring-brand-600/15">{text}</span>;
}
/** Field label with its intake source chip. */
const lb = (label: string, k: string) => <>{label}<SrcChip k={k} /></>;
const num = (s: string) => (s.trim() === "" ? 0 : Number(s.replace(/,/g, "")));
const dec = (s: string) => s.replace(/,/g, "").trim() || "0";
const c = (x: string | number) => Math.round(Number(x) * 100);
const f2 = (cents: number) => money((cents / 100).toFixed(2));
type Year = { year: number; opening: string; interest: number; payment: number; closing: string; depreciation: number; rou: string };
/** Engine monthly rows → calendar years (cents, so totals are exact). */
function byYear(rows: ScheduleRow[]): Year[] {
  const out = new Map<number, Year>();
  for (const r of rows) {
    const y = Number(r.month.slice(0, 4)), a = out.get(y);
    if (!a) out.set(y, { year: y, opening: r.liabOpening, interest: c(r.interest), payment: c(r.payments), closing: r.liabClosing, depreciation: c(r.depreciation), rou: r.rouClosing });
    else Object.assign(a, { interest: a.interest + c(r.interest), payment: a.payment + c(r.payments), depreciation: a.depreciation + c(r.depreciation), closing: r.liabClosing, rou: r.rouClosing });
  }
  return [...out.values()];
}
const JUDGEMENTS: [string, string, string][] = [
  [
    "identified",
    "Is there an identified asset?",
    "Floor 4 specified in clause 2.1",
  ],
  ["direct", "Does the entity direct the use?", ""],
  [
    "renewal",
    "Is the renewal option reasonably certain to be exercised?",
    "No business plan beyond 2029",
  ],
  ["short", "Short term (12 months or less)?", ""],
  ["low", "Low value?", ""],
];

/** Version payload from the form (decimals stay strings). */
const versionOf = (v: typeof INIT, curve?: string) => {
  const exemption = v.judgements.short === "yes" ? "short-term" : v.judgements.low === "yes" ? "low-value" : "none";
  const pt = v.prior?.terms ?? {}, pa = v.prior?.assessment ?? {}, popts = (pa.options ?? []) as Rec[];
  return {
    terms: {
      ...pt,
      commencementDate: v.start,
      endDate: v.end,
      manualLines: (pt.manualLines as unknown[] | undefined) ?? [],
      nonLeasePerPayment: "0",
      separateNonLease: true,
      prepaidBeforeCommencement: "0",
      initialDirectCosts: dec(v.idc),
      incentivesReceived: dec(v.incentives),
      restorationEstimate: dec(v.restoration),
      paymentRule: { ...(pt.paymentRule as Rec | undefined), amount: v.payment.replace(/,/g, "").trim(), frequency: v.frequency, timing: v.timing, escalation: (pt.paymentRule as Rec | undefined)?.escalation ?? { type: "none" }, rentFreeMonths: (pt.paymentRule as Rec | undefined)?.rentFreeMonths ?? 0 },
    },
    assessment: {
      ...pa,
      identifiedAsset: v.judgements.identified === "yes",
      rightToControl: v.judgements.direct === "yes",
      exemption,
      exemptionRationale: exemption === "none" ? "" : v.rationale.trim(),
      // Options that came with the draft carry dates and prices the toggles can't express; keep them unless the user switched them all off.
      options: popts.length && (v.renewal || v.termination) ? popts.map((o) => ({ ...o, reasonablyCertain: (o.kind ?? o.type) === "termination" ? Boolean(o.reasonablyCertain) : v.judgements.renewal === "yes", rationale: v.rationale.trim() })) : [
        ...(v.renewal ? [{ type: "renewal", reasonablyCertain: v.judgements.renewal === "yes", rationale: v.rationale.trim() }] : []),
        ...(v.termination ? [{ type: "termination", reasonablyCertain: false, rationale: v.rationale.trim() }] : []),
      ],
      purchaseOption: { exists: v.purchase, reasonablyCertain: v.purchase ? false : null, rationale: v.purchase ? v.rationale.trim() : "" },
      termRationale: v.rationale.trim(),
    },
    ...(v.rateMode === "curve" && curve ? { rate: { value: curve, source: "curve" } } : {}),
  };
};

/** LB-01/LB-02 new lease wizard; the engine recalculates the preview as you type (debounced). */
export function NewLease({ step }: { step: (typeof LEASE_STEPS)[number] }) {
  const router = useRouter();
  const qc = useQueryClient();
  const idx = LEASE_STEPS.indexOf(step);
  const [v, setV] = useState(() => DRAFT ?? INIT);
  const [submitted, setSubmitted] = useState(SUBMITTED);
  const [calcRes, setCalc] = useState(CALC);
  const [busy, setBusy] = useState(false);
  const [dups, setDups] = useState<{ id: string; code: string; name: string }[]>([]);
  const setup = useLeasesSetup().data;
  const reviewers = reviewersOf(setup), currency = setup?.entity?.currency ?? "", entityName = setup?.entity?.name ?? "";
  const counterparties = useCounterparties().data ?? [];
  // Eager so queued writes read the latest rev from DRAFT.
  const set = (p: Partial<typeof INIT>) => {
    DRAFT = { ...(DRAFT ?? v), ...p };
    setV(DRAFT);
  };
  const datesOk = Boolean(v.start && v.end && termMonths(v.start, v.end) > 0);
  const payment = num(v.payment),
    override = num(v.override) / 100;
  const suggested = useSuggestedRate(v.id, datesOk ? v.start : undefined, datesOk ? v.end : undefined).data;
  const rateStr = v.rateMode === "curve" ? suggested?.value || "" : v.override ? pctToRatio(v.override) : "";
  const rate = Number(rateStr) || 0;
  const rows = (calcRes?.computation?.rows as ScheduleRow[] | undefined) ?? [];
  const years = byYear(rows);
  const calc = calcRes?.liability != null && rows.length ? calcRes : null;
  const dupOf = dups[0];
  const dup = Boolean(dupOf) && !v.dupDismissed;
  const exempt = v.judgements.short === "yes" || v.judgements.low === "yes";
  const overrideOk =
    v.rateMode !== "manual" ||
    (override > 0 && v.justification.trim().length >= 10);
  // Step rents: paymentRule.amountSteps from their start date; one-off dated payments: manualLines.
  const lines = [
    ...(((v.prior?.terms.paymentRule as Rec | undefined)?.amountSteps ?? []) as Rec[]).map((x) => ({ date: x.from, amount: x.amount, kind: "From" })),
    ...((v.prior?.terms.manualLines ?? []) as Rec[]).map((x) => ({ date: x.date, amount: x.amount, kind: "One-off" })),
  ];
  const priorOpts = ((v.prior?.assessment.options ?? []) as Rec[]);
  const go = (n: number) => router.push(`/leases/new/${LEASE_STEPS[n]}`);

  // One write at a time: every PATCH / calculate needs the latest rev.
  const chain = useRef<Promise<unknown>>(Promise.resolve());
  const queue = <T,>(fn: () => Promise<T>) => {
    const p = chain.current.then(fn, fn);
    chain.current = p.catch(() => undefined);
    return p;
  };
  const bump = (rev: number) => set({ rev });
  /** Create the draft (and the counterparty) the first time, otherwise patch the contract fields. */
  const ensureDraft = () =>
    queue(async () => {
      const x = DRAFT ?? v;
      const name = x.counterparty.trim();
      const cp = counterparties.find((k) => k.name.toLowerCase() === name.toLowerCase())?.id ?? (await api.post<{ id: string }>("/api/leases/register/counterparties", { name })).id;
      if (!x.id) {
        const r = await api.post<{ id: string; rev: number; code: string }>("/api/leases/register", { name: x.name.trim(), assetClass: x.cls, counterpartyId: cp, location: x.location.trim() });
        set({ id: r.id, rev: r.rev, code: r.code });
        const p = await api.patch<{ rev: number }>(`/api/leases/register/${r.id}`, { rev: r.rev, lease: { costCentre: x.ref.trim() } });
        bump(p.rev);
        return r.id;
      }
      const p = await api.patch<{ rev: number }>(`/api/leases/register/${x.id}`, { rev: x.rev, lease: { name: x.name.trim(), assetClass: x.cls, counterpartyId: cp, location: x.location.trim(), costCentre: x.ref.trim() } });
      bump(p.rev);
      return x.id;
    });
  /** Save the version inputs (and the override rate), then let the engine calculate when the inputs are complete. */
  const saveAndCalc = () =>
    queue(async () => {
      const x = DRAFT ?? v;
      if (!x.id) return;
      let rev = (await api.patch<{ rev: number }>(`/api/leases/register/${x.id}`, { rev: x.rev, version: versionOf(x, suggested?.value) })).rev;
      const posted = x.rateMode === "manual" && x.override && x.justification.trim().length >= 10 ? `${pctToRatio(x.override)}|${x.justification.trim()}` : "";
      if (posted && posted !== x.ratePosted)
        rev = (await api.post<{ rev: number }>(`/api/leases/register/${x.id}/rate-override`, { rev, value: pctToRatio(x.override), source: "override", reason: x.justification.trim() })).rev;
      if (posted !== x.ratePosted) set({ ratePosted: posted });
      bump(rev);
      if (!(x.start && x.end && num(x.payment) > 0 && (exempt || rateStr))) return;
      const r = await api.post<Calc>(`/api/leases/register/${x.id}/calculate`, { rev });
      bump(r.rev);
      setCalc((CALC = r));
    });
  // Live preview: debounce edits, then save + calculate.
  useEffect(() => {
    if (!v.id || idx === 0 || submitted) return;
    const t = setTimeout(() => void saveAndCalc().catch((e: Error) => toast.error(e.message)), 800);
    return () => clearTimeout(t);
  }, [v.start, v.end, v.payment, v.frequency, v.timing, v.idc, v.incentives, v.restoration, v.rateMode, v.override, v.justification, v.renewal, v.termination, v.purchase, v.judgements, v.rationale, suggested?.value]); // eslint-disable-line react-hooks/exhaustive-deps

  const next = async () => {
    if (idx > 0) return go(idx + 1);
    setBusy(true);
    try {
      const id = await ensureDraft();
      const d = v.dupDismissed ? [] : await api.get<{ id: string; code: string; name: string }[]>(`/api/leases/register/${id}/duplicates`);
      setDups(d);
      if (!d.length) go(1);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const blocked =
    idx === 0 && dup
      ? "Review the possible duplicate first"
      : idx === 0 && (!v.name.trim() || !v.counterparty.trim())
        ? "Enter the lease name and counterparty"
        : idx === 1 && !datesOk
          ? "End date must be after commencement"
          : idx === 2 && !(payment > 0)
            ? "Enter the payment amount"
            : idx === 3 && !overrideOk
              ? "Add a rate and justification"
              : idx === 4 && (exempt || v.renewal || v.termination || v.purchase) && !v.rationale.trim()
                ? "Explain the judgement"
                : undefined;
  const submitBlocked = !v.id
    ? "Save the contract step first"
    : !datesOk
      ? "Set valid dates"
      : !(payment > 0)
        ? "Enter the payment amount"
        : !calcRes?.checksOk
          ? "Wait for the engine to calculate"
          : undefined;
  const submit = () => {
    const approver = reviewers.find((m) => m.id === v.reviewer) ?? reviewers[0];
    if (!approver) {
      toast.error(
        "There's no reviewer to send this to. Ask an administrator to give someone the Lease reviewer role.",
      );
      return;
    }
    setBusy(true);
    saveAndCalc()
      .then(() => queue(() => api.post<{ rev: number }>(`/api/leases/register/${(DRAFT ?? v).id}/submit`, { rev: (DRAFT ?? v).rev, approverId: approver.id, note: v.note.trim() })))
      .then(() => {
        SUBMITTED = v.code;
        setSubmitted(v.code);
        void qc.invalidateQueries({ queryKey: qk.leases.all });
        toast.success("Lease submitted", {
          description: `${approver.name} has been notified.`,
        });
      })
      .catch((e: Error) => toast.error(e.message))
      .finally(() => setBusy(false));
  };
  const restart = () => {
    DRAFT = null;
    SUBMITTED = null;
    CALC = null;
    SRC = null;
    setV(INIT);
    setCalc(null);
    setSubmitted(null);
  };
  // typed but not yet saved as a draft (drafts save after the contract step): confirm before the back arrow drops it
  const unsaved = v !== INIT && !v.code;
  const shell = (children: ReactNode) => (
    <PageShell
      title={v.name || "New lease"}
      breadcrumbs={[
        { name: "Lease Accounting", href: "/leases" },
        { name: "New lease", href: "/leases/new" },
        { name: "Enter manually" },
      ]}
      back={{ href: "/leases/new", label: "New lease" }}
    >
      <LeaveGuard when={unsaved} />
      {children}
    </PageShell>
  );

  if (submitted)
    return shell(
      <section
        role="status"
        className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5 p-10 text-center"
      >
        <CheckCircle2 className="size-14 text-content-success" />
        <h2 className="font-display text-xl font-semibold text-content-emphasis">
          {submitted} submitted for approval
        </h2>
        <p className="text-sm text-content-subtle">
          The reviewer has been notified.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <LinkButton href="/leases/register">View in register</LinkButton>
          <Button
            variant="secondary"
            className="w-auto"
            text="New lease"
            onClick={() => {
              restart();
              go(0);
            }}
          />
          <LinkButton href="/leases/register" variant="outline">
            Back to register
          </LinkButton>
        </div>
      </section>,
    );

  return shell(
    <div className="flex flex-col gap-6">
      <ol className="flex flex-wrap items-center gap-2" aria-label="Steps">
        {LABEL.map((l, i) => (
          <li
            key={l}
            className="flex items-center gap-2"
            aria-current={i === idx ? "step" : undefined}
          >
            {i > 0 && (
              <span aria-hidden className="h-px w-4 bg-border-default sm:w-6" />
            )}
            <button
              type="button"
              onClick={() => i < idx && go(i)}
              disabled={i > idx}
              className="flex items-center gap-2 disabled:cursor-default"
            >
              <span
                className={cn(
                  "inline-flex size-6 items-center justify-center rounded-full text-xs font-medium",
                  i < idx
                    ? "bg-brand-600 text-white"
                    : i === idx
                      ? "border-2 border-brand-600 text-brand-700"
                      : "border border-border-default text-content-subtle",
                )}
              >
                {i < idx ? <CheckCircle2 className="size-3.5" /> : i + 1}
              </span>
              <span
                className={cn(
                  "hidden text-sm md:inline",
                  i === idx
                    ? "font-medium text-content-emphasis"
                    : "text-content-subtle",
                )}
              >
                {l}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="flex min-w-0 flex-col gap-5 rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5 p-6">
          <h2 className="text-base font-display font-medium tracking-[-0.01em] text-content-emphasis">
            {LABEL[idx]}
          </h2>
          {step === "contract" && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label={lb("Lease name", "name")}
                  id="nl-name"
                  className="sm:col-span-2"
                >
                  <Input
                    id="nl-name"
                    value={v.name}
                    onChange={(e) => set({ name: e.target.value })}
                  />
                </Field>
                <Field label="Entity" id="nl-ent">
                  <Select id="nl-ent" value="entity" disabled>
                    <option value="entity">{entityName}</option>
                  </Select>
                </Field>
                <Field
                  label={lb("Counterparty", "counterparty")}
                  id="nl-cp"
                  help="Pick an existing lessor or type a new one"
                >
                  <Input
                    id="nl-cp"
                    list="nl-cps"
                    value={v.counterparty}
                    maxLength={200}
                    onChange={(e) =>
                      set({ counterparty: e.target.value, dupDismissed: false })
                    }
                  />
                </Field>
                <datalist id="nl-cps">
                  {counterparties.map((k) => (
                    <option key={k.id} value={k.name} />
                  ))}
                </datalist>
                <Field label={lb("Asset class", "cls")} id="nl-cls">
                  <Select
                    id="nl-cls"
                    value={v.cls}
                    onChange={(e) => set({ cls: e.target.value })}
                  >
                    {ASSET_CLASSES.map(([k, l]) => (
                      <option key={k} value={k}>{l}</option>
                    ))}
                  </Select>
                </Field>
                <Field label={lb("Cost centre / contract reference", "ref")} id="nl-ref">
                  <Input
                    id="nl-ref"
                    value={v.ref}
                    maxLength={100}
                    onChange={(e) => set({ ref: e.target.value })}
                  />
                </Field>
                <Field label={lb("Location", "location")} id="nl-loc" className="sm:col-span-2">
                  <Input
                    id="nl-loc"
                    value={v.location}
                    onChange={(e) =>
                      set({ location: e.target.value, dupDismissed: false })
                    }
                  />
                </Field>
              </div>
              {!SRC && (
                <p className="flex items-center gap-2 rounded-lg border border-border-subtle bg-bg-muted px-4 py-3 text-sm text-content-subtle">
                  <FileText className="size-4" />
                  Attach the signed contract from the lease&apos;s Documents tab
                  after submitting.
                </p>
              )}
              {dup && (
                <Banner
                  variant="warning"
                  title={`Possible duplicate: ${dupOf?.code} (${dupOf?.name}) has the same counterparty.`}
                  description="Review before continuing."
                  action={
                    <div className="flex gap-2">
                      {dupOf && (
                        <LinkButton
                          href={`/leases/register/${dupOf.id}/summary`}
                          variant="outline"
                          className="h-8"
                        >
                          Compare
                        </LinkButton>
                      )}
                      <Button
                        size="sm"
                        variant="secondary"
                        className="w-auto"
                        text="Not a duplicate"
                        onClick={() => {
                          set({ dupDismissed: true });
                          go(1);
                        }}
                      />
                    </div>
                  }
                />
              )}
            </>
          )}
          {step === "terms" && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={lb("Commencement date", "start")} id="nl-start">
                  <Input
                    id="nl-start"
                    type="date"
                    value={v.start}
                    onChange={(e) => set({ start: e.target.value })}
                  />
                </Field>
                <Field
                  label={lb("End date", "end")}
                  id="nl-end"
                  error={
                    v.start && v.end && !datesOk
                      ? "End date must be after commencement."
                      : undefined
                  }
                >
                  <Input
                    id="nl-end"
                    type="date"
                    value={v.end}
                    onChange={(e) => set({ end: e.target.value })}
                  />
                </Field>
              </div>
              {datesOk && (
                <Badge variant="gray" className="w-fit">
                  Term {termMonths(v.start, v.end)} months
                </Badge>
              )}
              {(
                [
                  [
                    "renewal",
                    "Renewal option",
                    "2 years · reasonably certain? Answered in Judgements.",
                  ],
                  ["termination", "Termination option", ""],
                  ["purchase", "Purchase option", ""],
                ] as const
              ).map(([k, l, d]) => (
                <label key={k} className="flex items-start gap-3 text-sm">
                  <Switch
                    checked={v[k]}
                    fn={(c: boolean) => set({ [k]: c } as Partial<typeof INIT>)}
                    aria-label={l}
                  />
                  <span>
                    <span className="block text-content-emphasis">{l}</span>
                    {d && (
                      <span className="block text-xs text-content-subtle">
                        {d}
                      </span>
                    )}
                  </span>
                </label>
              ))}
            </>
          )}
          {step === "payments" && (
            <>
              <ToggleGroup
                className="w-fit"
                selected="fixed"
                selectAction={(o) =>
                  o === "irregular" &&
                  toast(
                    "Irregular schedules are entered as a table, coming with the backend engine.",
                  )
                }
                options={[
                  { value: "fixed", label: "Fixed schedule" },
                  { value: "irregular", label: "Irregular schedule" },
                ]}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label={lb(`Amount · ${currency}`, "payment")}
                  id="nl-amt"
                  error={
                    v.payment && !(payment > 0)
                      ? "Enter the payment amount."
                      : undefined
                  }
                >
                  <Input
                    id="nl-amt"
                    inputMode="decimal"
                    value={v.payment}
                    onChange={(e) => set({ payment: e.target.value })}
                  />
                </Field>
                <Field label={lb("Frequency", "frequency")} id="nl-freq">
                  <Select
                    id="nl-freq"
                    value={v.frequency}
                    onChange={(e) =>
                      set({ frequency: e.target.value as Frequency })
                    }
                  >
                    <option value="annual">Annual</option>
                    <option value="quarterly">Quarterly</option>
                    <option value="monthly">Monthly</option>
                  </Select>
                </Field>
                <Field label={lb("Initial direct costs", "idc")} id="nl-idc">
                  <Input
                    id="nl-idc"
                    inputMode="decimal"
                    value={v.idc}
                    onChange={(e) => set({ idc: e.target.value })}
                  />
                </Field>
                <Field label={lb("Incentives received", "incentives")} id="nl-inc">
                  <Input
                    id="nl-inc"
                    inputMode="decimal"
                    value={v.incentives}
                    onChange={(e) => set({ incentives: e.target.value })}
                  />
                </Field>
                <Field label={lb("Restoration provision", "restoration")} id="nl-res">
                  <Input
                    id="nl-res"
                    inputMode="decimal"
                    value={v.restoration}
                    onChange={(e) => set({ restoration: e.target.value })}
                  />
                </Field>
              </div>
              <RadioGroup
                value={v.timing}
                onValueChange={(t) =>
                  set({ timing: t as "arrears" | "advance" })
                }
                aria-label="Payment timing"
              >
                {(
                  [
                    ["arrears", "In arrears", "Paid at the end of each period"],
                    [
                      "advance",
                      "In advance",
                      "Paid at the start of each period",
                    ],
                  ] as const
                ).map(([val, l, d]) => (
                  <label key={val} className="flex items-start gap-3 text-sm">
                    <RadioGroupItem value={val} className="mt-0.5" />
                    <span>
                      <span className="block text-content-emphasis">{l}</span>
                      <span className="block text-xs text-content-subtle">
                        {d}
                      </span>
                    </span>
                  </label>
                ))}
              </RadioGroup>
              {lines.length > 0 && (
                <DataGrid
                  className="[&_table]:min-w-[280px]"
                  caption="Payment steps from the contract"
                  head={["Type", "Date", `Amount · ${currency}`]}
                  right={[2]}
                  rows={lines.map((l) => [l.kind, str(l.date), money(str(l.amount))])}
                />
              )}
              {calc && (
                <DataGrid
                  className="w-fit [&_table]:min-w-[280px]"
                  caption="Generated payments"
                  head={["Year", "Payments"]}
                  right={[1]}
                  rows={years.map((r) => [r.year, f2(r.payment)])}
                  foot={[
                    "Total",
                    f2(years.reduce((a, r) => a + r.payment, 0)),
                  ]}
                />
              )}
            </>
          )}
          {step === "rate" && (
            <>
              <RadioGroup
                value={v.rateMode}
                onValueChange={(m) => set({ rateMode: m })}
                aria-label="Rate source"
              >
                {(
                  [
                    [
                      "curve",
                      "Use curve rate",
                      suggested?.value
                        ? `Approved curve gives ${percentFromDecimal(suggested.value)} for this ${suggested.termYears} year term`
                        : "Set the dates to get the curve rate for this term",
                      false,
                    ],
                    [
                      "implicit",
                      "Rate implicit in the lease",
                      "When the lessor's rate is known",
                      true,
                    ],
                    [
                      "manual",
                      "Manual rate",
                      "Requires justification · highlighted for the reviewer",
                      false,
                    ],
                  ] as const
                ).map(([val, l, d, dis]) => (
                  <label
                    key={val}
                    className={cn(
                      "flex items-start gap-3 text-sm",
                      dis && "opacity-50",
                    )}
                  >
                    <RadioGroupItem
                      value={val}
                      disabled={dis}
                      className="mt-0.5"
                    />
                    <span>
                      <span className="block text-content-emphasis">{l}</span>
                      <span className="block text-xs text-content-subtle">
                        {d}
                      </span>
                    </span>
                  </label>
                ))}
              </RadioGroup>
              {v.rateMode === "manual" && (
                <div className="grid gap-4 sm:grid-cols-[200px_1fr]">
                  <Field
                    label={lb("Rate (%)", "override")}
                    id="nl-rate"
                    error={
                      override > 0 && override < 0.01
                        ? `Did you mean ${(override * 10000).toFixed(0)} %?`
                        : undefined
                    }
                  >
                    <Input
                      id="nl-rate"
                      inputMode="decimal"
                      value={v.override}
                      onChange={(e) => set({ override: e.target.value })}
                    />
                  </Field>
                  <Field
                    label="Justification"
                    id="nl-just"
                    error={
                      v.justification && v.justification.trim().length < 10
                        ? "Explain why the curve rate isn't used."
                        : undefined
                    }
                  >
                    <Textarea
                      id="nl-just"
                      value={v.justification}
                      maxLength={500}
                      onChange={(e) => set({ justification: e.target.value })}
                    />
                  </Field>
                </div>
              )}
            </>
          )}
          {step === "judgements" && (
            <>
              {JUDGEMENTS.map(([k, q, note]) => (
                <div
                  key={k}
                  className="flex flex-wrap items-center gap-4 rounded-lg border border-border-subtle p-4"
                >
                  <span className="flex-1 text-sm text-content-emphasis">
                    {q}
                    {note && (
                      <span className="block text-xs text-content-subtle">
                        {note}
                      </span>
                    )}
                  </span>
                  <ToggleGroup
                    selected={v.judgements[k]}
                    selectAction={(a) =>
                      set({ judgements: { ...v.judgements, [k]: a } })
                    }
                    options={[
                      { value: "yes", label: "Yes" },
                      { value: "no", label: "No" },
                    ]}
                  />
                </div>
              ))}
              {priorOpts.length > 0 && (
                <DataGrid
                  caption="Options in the contract"
                  head={["Option", "Exercise from", "Exercise to", "New end date", "Price"]}
                  rows={priorOpts.map((o) => [str(o.kind ?? o.type), str(o.exerciseFrom) || "Not set", str(o.exerciseTo) || "Not set", str(o.newEndDate) || "Not set", o.price ? money(str(o.price)) : "Not set"])}
                />
              )}
              {(exempt || v.renewal || v.termination || v.purchase) && (
                <Field label="Rationale (shown to the reviewer)" id="nl-rat" help="Why the exemption or option assessment applies">
                  <Textarea id="nl-rat" value={v.rationale} maxLength={2000} onChange={(e) => set({ rationale: e.target.value })} />
                </Field>
              )}
              {exempt ? (
                <Banner
                  variant="info"
                  title="Exempt: payments are expensed. No ROU asset or liability is recognised."
                />
              ) : v.judgements.identified === "yes" &&
                v.judgements.direct === "yes" ? (
                <Banner
                  variant="neutral"
                  title="Recognise on balance sheet: IFRS 16 lessee model."
                  description="Judgements are reviewed before approval."
                />
              ) : (
                <Banner
                  variant="warning"
                  title="Not a lease under IFRS 16: the contract may be a service."
                />
              )}
            </>
          )}
          {step === "preview" &&
            (calc ? (
              <>
                <DataGrid
                  caption="Lease schedule"
                  head={[
                    "Period",
                    "Opening",
                    "Interest",
                    "Payment",
                    "Closing",
                    "Depreciation",
                    "ROU carrying",
                  ]}
                  right={[1, 2, 3, 4, 5, 6]}
                  rows={years.map((r) => [
                    r.year,
                    money(r.opening),
                    f2(r.interest),
                    f2(r.payment),
                    money(r.closing),
                    f2(r.depreciation),
                    money(r.rou),
                  ])}
                  foot={[
                    "Total interest",
                    "",
                    f2(years.reduce((a, r) => a + r.interest, 0)),
                    "",
                    "",
                    "",
                    "",
                  ]}
                />
                <p className="text-xs text-content-subtle">
                  Last period absorbs rounding (0.01).
                </p>
                <LeaseChart
                  data={[
                    {
                      date: yearDate(v.start.slice(0, 4)),
                      values: { l: Number(calc.liability), r: Number(calc.rou) },
                    },
                    ...years.map((r) => ({
                      date: yearDate(r.year + 1),
                      values: { l: Number(r.closing), r: Number(r.rou) },
                    })),
                  ]}
                  series={[
                    { id: "l", label: "Liability", color: "text-brand-600" },
                    { id: "r", label: "ROU", color: "text-content-info" },
                  ]}
                />
                <p className="rounded-lg border border-border-subtle bg-bg-muted px-4 py-3 font-mono text-xs text-content-default">
                  Dr ROU asset {money(calc.rou)} / Cr Lease liability{" "}
                  {money(calc.liability)} · {v.start}
                </p>
                <Accordion type="single" collapsible>
                  <AccordionItem value="pv">
                    <AccordionTrigger>
                      How was this calculated?
                    </AccordionTrigger>
                    <AccordionContent>
                      <code className="block font-mono text-xs text-content-default">
                        PV = sum of payment / (1 + {percentFromDecimal(rateStr)})^t over{" "}
                        {((calc.computation?.flows as unknown[]) ?? []).length} payments ({v.timing}) ={" "}
                        {money(calc.liability)}
                      </code>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </>
            ) : (
              <Banner
                variant="warning"
                title="Complete the dates, payment and rate to preview the schedule."
              />
            ))}
          {step === "submit" && (
            <>
              <ul className="flex flex-col gap-2">
                {[
                  "Contract details complete",
                  ...(v.rateMode === "manual"
                    ? ["Rate override justified"]
                    : []),
                  "Judgements answered",
                  ...(v.dupDismissed ? ["Possible duplicate dismissed"] : []),
                ].map((t) => (
                  <li
                    key={t}
                    className="flex items-center gap-2 text-sm text-content-default"
                  >
                    <CheckCircle2 className="size-4 text-content-success" />
                    {t}
                  </li>
                ))}
              </ul>
              <Field label="Reviewer" id="nl-rev">
                <Select
                  id="nl-rev"
                  value={v.reviewer || reviewers[0]?.id || ""}
                  onChange={(e) => set({ reviewer: e.target.value })}
                >
                  {reviewers.length ? (
                    reviewers.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                        {m.title ? ` (${m.title})` : ""}
                      </option>
                    ))
                  ) : (
                    <option value="">No reviewer available</option>
                  )}
                </Select>
              </Field>
              <Field label="Note for reviewer (optional)" id="nl-note">
                <Textarea
                  id="nl-note"
                  maxLength={500}
                  value={v.note}
                  onChange={(e) => set({ note: e.target.value })}
                />
              </Field>
              <p className="text-xs text-content-subtle">
                You can&apos;t approve your own lease.
              </p>
            </>
          )}
        </section>
        <aside className="flex h-fit flex-col gap-3 rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5 p-5 lg:sticky lg:top-6">
          <p className="text-xs font-medium uppercase tracking-wide text-content-subtle">
            Live preview
          </p>
          <div>
            <p className="text-xs text-content-subtle">
              Lease liability at commencement
            </p>
            <p className="font-display text-2xl font-semibold tabular-nums text-content-emphasis">
              {calc ? `${currency} ${money(calc.liability)}` : "Not calculated"}
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-xs text-content-subtle">ROU asset</dt>
              <dd className="tabular-nums text-content-emphasis">
                {calc ? money(calc.rou) : "Not calculated"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-content-subtle">
                Annual depreciation
              </dt>
              <dd className="tabular-nums text-content-emphasis">
                {calc && years[0] ? f2(years[1]?.depreciation ?? years[0].depreciation) : "Not calculated"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-content-subtle">Term</dt>
              <dd className="text-content-emphasis">
                {calc ? `${rows.length} months` : "Not set"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-content-subtle">Rate</dt>
              <dd className="text-content-emphasis">
                {rate ? percentFromDecimal(rateStr) : "Not set"}
                {v.rateMode !== "curve" && (
                  <Badge variant="amber" className="ml-1">
                    override
                  </Badge>
                )}
              </dd>
            </div>
          </dl>
          {calc && (
            <div className="h-12 text-brand-600">
              <MiniAreaChart
                data={[calc.liability, ...years.map((r) => r.closing)].map(
                  (value, i) => ({ date: yearDate(2000 + i), value: Number(value) }),
                )}
              />
            </div>
          )}
          <p className="text-xs text-content-muted">
            {busy ? "Saving…" : calcRes && !calcRes.checksOk ? "Engine checks failed · fix the inputs" : "Calculated by the engine · draft saved"}
          </p>
        </aside>
      </div>
      <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-2 rounded-full border border-border-subtle bg-bg-default py-2 pl-5 pr-2 shadow-sm">
        <span className="text-xs text-content-subtle">
          {v.code ? `${v.code} · draft saved` : "New lease · saved as a draft after the contract step"}
        </span>
        <span className="ml-auto flex gap-2">
          {idx > 0 && (
            <Button
              variant="outline"
              className="w-auto rounded-full"
              icon={<ArrowLeft className="size-4" />}
              text="Back"
              onClick={() => go(idx - 1)}
            />
          )}
          {idx < LEASE_STEPS.length - 1 ? (
            <Button
              variant="brand"
              className="w-auto rounded-full"
              right={<ArrowRight className="size-4" />}
              text="Continue"
              disabledTooltip={blocked}
              loading={busy && idx === 0}
              onClick={() => void next()}
            />
          ) : (
            <Button
              variant="brand"
              className="w-auto rounded-full"
              text="Submit for approval"
              disabledTooltip={submitBlocked}
              loading={busy}
              onClick={submit}
            />
          )}
        </span>
      </div>
    </div>,
  );
}


/** Asks before the page back arrow leaves a lease that has typed values but no saved draft yet. */
function LeaveGuard({ when }: { when: boolean }) {
  useEffect(() => {
    if (!when) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.('a[aria-label^="Back to"]');
      // shortcut: native confirm, swap for the house modal if this guard spreads to other screens
      if (a && !window.confirm("Leave this lease? What you typed on this step is not saved yet.")) { e.preventDefault(); e.stopPropagation(); }
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [when]);
  return null;
}
