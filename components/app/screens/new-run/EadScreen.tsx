"use client";
import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Check, Download, Info, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/app/atoms/Button";
import { DateField, fmtDate } from "@/components/app/atoms/Field";
import { SummaryStrip } from "@/components/app/molecules/Cards";
import { Tabs } from "@/components/app/molecules/Controls";
import { toast } from "@/components/app/molecules/Toast";
import { C } from "@/components/app/charts";
import type { EadV } from "@/lib/app/adapters/wizard";
import { useEadLoan, usePreviews, useUpdateRun } from "@/lib/hooks/ecl-wizard";
import { Section, WizardFooter, WizardGate, WizardHeader, useWizard } from "./wizard";
import { Chip, TD, TH, csv, downloadText } from "./parts";
import { EadLoan } from "./EadLoan";
import { AcceptWarnings, ChecksList, DatasetFiles, DatasetStatus, blockedReason, useDataset } from "./Dataset";

type Ead = EadV;
type Step = "checks" | "reconciliation" | "loans" | "exceptions";
type Group = string;
const STEPS: Step[] = ["checks", "reconciliation", "loans", "exceptions"];
const mono = "font-mono text-[0.68rem] tracking-[0.05em] text-body uppercase";
const BAR: Record<string, string> = { blue: C.blue, s2: C.s2, off: "#C5D3D1" };

/** P20/P21 · EAD step. ?step=checks|reconciliation|loans|exceptions, &loan= for the loan rundown. */
export function EadScreen() {
  return (
    <WizardGate>
      <EadStep />
    </WizardGate>
  );
}

function EadStep() {
  const { id, run, dto } = useWizard();
  const ds = run!.ead;
  const { up, validate } = useDataset(id, ds, "EAD");
  const { ead } = usePreviews(dto);
  const results = !up.active && (ds.phase === "blocking" || ds.phase === "review" || ds.phase === "accepted");
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <WizardHeader at="ead" caption="EAD · 3 of 3" needsFixing={ds.phase === "blocking"} />
      <DatasetFiles runId={id!} ds={ds} kind="EAD" up={up} editable={run!.editable} />
      {results ? <Results ead={ead} /> : <DatasetStatus runId={id!} ds={ds} kind="EAD" uploading={up.active} validate={validate} />}
      <WizardFooter back={["/ecl/runs/new/lgd", "LGD"]} next="/ecl/runs/new/review" nextLabel="Continue to review" blocked={blockedReason(ds, "EAD", up.active)} />
    </div>
  );
}

/** Reporting date: the run's, or (blank) the file's. Apply saves it on the run; the server then re-checks EAD. */
function DateBar({ fileDate }: { fileDate: string | null }) {
  const { id, run } = useWizard();
  const update = useUpdateRun(id);
  const [date, setDate] = useState(run!.date || fileDate || "");
  const matches = !run!.date || !fileDate || run!.date === fileDate;
  return (
    <form
      className="flex flex-wrap items-center gap-3"
      onSubmit={(e) => (e.preventDefault(), update.mutate({ reportingDate: date || null }, { onSuccess: () => toast("Reporting date saved · EAD is checked again"), onError: (x) => toast(x.message) }))}
    >
      <label htmlFor="ead-date" className="font-ui text-sm text-ink">Reporting date</label>
      <DateField id="ead-date" value={date} onValueChange={setDate} disabled={!run!.editable} className="w-52" />
      <Button type="submit" loading={update.isPending} disabled={!run!.editable || date === (run!.date || fileDate || "")}>Apply to run</Button>
      <span aria-hidden className="h-6 w-px bg-line" />
      <span role="status" className={cn("inline-flex h-9 items-center gap-2 border px-3 font-mono text-[0.7rem] tracking-[0.05em] uppercase", matches ? "border-s1/30 bg-s1-wash text-s1-ink" : "border-s3/30 bg-s3-wash text-s3-ink")}>
        {!run!.date ? <>From the file · {fmtDate(fileDate ?? "") || "not found"}</> : matches ? <>Matches run details <Check strokeWidth={2} className="size-3.5" /></> : <>File says {fmtDate(fileDate ?? "")} · run {fmtDate(run!.date)} <X strokeWidth={2} className="size-3.5" /></>}
      </span>
    </form>
  );
}

function Results({ ead }: { ead: EadV | null }) {
  const sp = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const { id, run } = useWizard();
  const ds = run!.ead;
  const raw = sp.get("step") as Step | null;
  const step: Step = raw && STEPS.includes(raw) ? raw : ds.counts.block || ds.counts.review ? "checks" : "reconciliation";
  const set = (p: Record<string, string>) => {
    const q = new URLSearchParams(sp.toString());
    Object.entries(p).forEach(([k, v]) => q.set(k, v));
    router.replace(`${path}?${q}`, { scroll: false });
  };
  const loanId = sp.get("loan");
  // Loans outside the preview come from the server walk (N2); it reads computed results, so null before compute.
  const extra = useEadLoan(id, step === "loans" && loanId && !ead?.schedules[loanId] ? loanId : null);
  const blocking = ds.phase === "blocking";
  if (!ead)
    return (
      <Section className="p-4">
        <SummaryStrip passed={ds.counts.passed} review={ds.counts.review} blocking={ds.counts.block} />
        <ChecksList checks={ds.checks} />
        <AcceptWarnings runId={id!} ds={ds} kind="EAD" />
      </Section>
    );
  const recPassed = ead.reconciliation.filter((r) => r.passed).length;
  return (
        <Section>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-2 p-4 pb-0">
            <DateBar fileDate={ead.reportingDate} />
            <SummaryStrip passed={ds.counts.passed} review={ds.counts.review} blocking={ds.counts.block}>
              {blocking ? "Fix the blocking items and upload again." : ds.counts.review ? (ds.phase === "accepted" ? "Review items accepted." : "Read the items to review, then accept them below.") : "Nothing to accept. You can continue to review."}
            </SummaryStrip>
            <p className={cn(mono, "text-ink tabular-nums")}>
              Checked {ead.loanCount.toLocaleString("en-US")} loans · {ead.totals.excludedRows.toLocaleString("en-US")} rows excluded · {ead.stageSummary.filter((s) => s.key !== "Total").length} stages · job <span className="normal-case">{ds.jobId}</span>
            </p>
            <Tabs
              label="EAD results"
              className="mt-1 overflow-x-auto"
              value={step}
              onChange={(v) => set({ step: v })}
              items={[
                { value: "checks", label: "Checks", count: ds.counts.review + ds.counts.block },
                { value: "reconciliation", label: `Reconciliation ${recPassed}/${ead.reconciliation.length}` },
                { value: "loans", label: "Loans & Steps 3-10" },
                { value: "exceptions", label: "Exceptions", count: ead.exceptionsTotal },
              ]}
            />
          </div>
          <div role="tabpanel" aria-label={step} className="p-4">
            {step === "checks" && (
              <div className="-m-4">
                <ChecksList checks={ds.checks} />
              </div>
            )}
            {step === "reconciliation" && (
              <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-2">
                <Reconciliation ead={ead} />
                <Exceptions ead={ead} preview onOpen={() => set({ step: "exceptions" })} onLoan={(l) => set({ step: "loans", loan: l })} />
              </div>
            )}
            {step === "loans" && <EadLoan key={loanId} ead={ead} loanId={loanId} onLoan={(l) => set({ loan: l })} extra={extra.data} currency={run!.currency} />}
            {step === "exceptions" && <Exceptions ead={ead} onLoan={(l) => set({ step: "loans", loan: l })} />}
          </div>
          <div className="px-4 pb-4">
            <AcceptWarnings runId={id!} ds={ds} kind="EAD" />
          </div>
          {!ds.counts.review && !blocking && (
            <p className="mx-4 mb-4 flex gap-3 border border-line-blue bg-wash px-4 py-3 font-ui text-sm text-ink">
              <Info aria-hidden strokeWidth={1.5} className="mt-0.5 size-[18px] shrink-0 text-blue" />
              No checks need accepting for EAD. Exceptions are applied automatically and listed in the Exception Report.
            </p>
          )}
        </Section>
  );
}

function Reconciliation({ ead }: { ead: Ead }) {
  const n = ead.reconciliation.length;
  const ok = ead.reconciliation.filter((r) => r.passed).length;
  return (
    <section aria-labelledby="recon-h" className="border border-line">
      <div className="flex flex-wrap items-center gap-3 px-4 py-3">
        <h3 id="recon-h" className="flex items-center gap-2 font-mono text-[0.8rem] tracking-[0.05em] text-ink uppercase">
          <span aria-hidden className="size-2 bg-blue" /> Reconciliation · {ok} / {n} passed
        </h3>
        <span className={cn(mono, "ml-auto")}>Every total ties back to the input files</span>
      </div>
      <ul className="border-t border-line">
        {ead.reconciliation.map((r) => (
          <li key={r.title} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line px-4 py-2.5">
            <span aria-hidden className={cn("grid size-5 shrink-0 place-items-center text-white", r.passed ? "bg-s1" : "bg-s3")}>{r.passed ? <Check strokeWidth={3} className="size-3" /> : <X strokeWidth={3} className="size-3" />}</span>
            <span className="min-w-0 flex-1">
              <span className="block font-ui text-sm font-medium text-ink">{r.title}</span>
              <span className="block font-mono text-[0.62rem] tracking-[0.04em] text-body uppercase">{r.rule}</span>
            </span>
            <span className="font-mono text-[0.75rem] break-all text-ink tabular-nums">{r.value}</span>
            <Chip tone={r.passed ? "green" : "red"}>{r.passed ? "Pass" : "Fail"}</Chip>
          </li>
        ))}
      </ul>
      <p className="m-4 flex gap-3 border border-line-blue bg-wash px-4 py-3 font-ui text-sm text-ink">
        <Info aria-hidden strokeWidth={1.5} className="mt-0.5 size-[18px] shrink-0 text-blue" />
        Reconciliation runs again at compute. If any total stops matching, the run stops before results are written.
      </p>
    </section>
  );
}

function Exceptions({ ead, preview, onOpen, onLoan }: { ead: Ead; preview?: boolean; onOpen?: () => void; onLoan: (id: string) => void }) {
  const capKey = ead.exceptionGroups.find((x) => /cap/i.test(x.key))?.key;
  const [g, setG] = useState<Group>(preview && capKey ? capKey : "all");
  const [n, setN] = useState(preview ? 8 : 100);
  const all = ead.exceptionRows.filter((r) => g === "all" || r.group === g);
  const rows = all.slice(0, n);
  const total = g === "all" ? ead.exceptionsTotal : (ead.exceptionGroups.find((x) => x.key === g)?.count ?? all.length);
  const focus = ead.capped[0];
  const chip = "inline-flex h-8 items-center gap-2 border px-3 font-mono text-[0.68rem] tracking-[0.04em] uppercase focus-visible:outline-2 focus-visible:outline-blue";
  return (
    <section aria-labelledby="exc-h" className="min-w-0 border border-line">
      <div className="flex flex-wrap items-center gap-3 px-4 py-3">
        <h3 id="exc-h" className="flex items-center gap-2 font-mono text-[0.8rem] tracking-[0.05em] text-ink uppercase">
          <span aria-hidden className="size-2 bg-blue" /> Exceptions {preview ? "preview" : ""} · {ead.exceptionsTotal}
        </h3>
        {preview && (
          <button type="button" onClick={onOpen} className="ml-auto inline-flex items-center gap-1 font-mono text-[0.7rem] tracking-[0.05em] text-blue uppercase hover:underline focus-visible:outline-2 focus-visible:outline-blue">
            Open all exceptions <ArrowRight strokeWidth={1.5} className="size-3.5" />
          </button>
        )}
      </div>
      <div className="px-4">
        <div aria-hidden className="flex h-3 bg-line">
          {ead.exceptionGroups.map((x) => <span key={x.key} style={{ width: `${(x.count / ead.exceptionsTotal) * 100}%`, background: BAR[x.color] }} />)}
        </div>
        <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Exception category">
          {[{ key: "all" as const, label: "All", count: ead.exceptionsTotal }, ...ead.exceptionGroups].map((x) => (
            <button key={x.key} type="button" role="radio" aria-checked={g === x.key} onClick={() => setG(x.key)} className={cn(chip, g === x.key ? "border-blue bg-wash text-blue" : "border-line-2 text-body hover:border-ink")}>
              {x.label} <span className="tabular-nums">{x.count}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="mt-3 overflow-x-auto border-t border-line">
        <table className="w-full min-w-[44rem] border-collapse font-ui text-sm text-ink">
          <caption className="sr-only">Exceptions written to the Exception Report</caption>
          <thead>
            <tr>{["Category", "Dataset", "Loan", "Customer", "Field", "Value", "Issue", "Action taken"].map((h) => <th key={h} scope="col" className={TH}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="align-top hover:bg-fill">
                <td className={TD}><Chip tone={/cap/i.test(r.group) ? "amber" : "grey"}>{r.group}</Chip></td>
                <td className={cn(TD, "font-mono text-[0.75rem]")}>{r.dataset}</td>
                <td className={TD}>
                  {r.loan === "-" ? "-" : <button type="button" onClick={() => onLoan(r.loan)} className="font-mono text-[0.75rem] whitespace-nowrap text-blue hover:underline focus-visible:outline-2 focus-visible:outline-blue">{r.loan}</button>}
                </td>
                <td className={cn(TD, "font-mono text-[0.75rem]")}>{r.customer}</td>
                <td className={TD}>{r.field}</td>
                <td className={cn(TD, "text-right font-mono text-[0.75rem] tabular-nums")}>{r.value}</td>
                <td className={cn(TD, "max-w-56 text-body")}>{r.issue}</td>
                <td className={cn(TD, "max-w-40")}>{r.action}</td>
              </tr>
            ))}
            {!rows.length && (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-body">No exceptions in this category.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-3 px-4 py-2.5">
        <span className={cn(mono, "tabular-nums")}>
          Showing {rows.length.toLocaleString("en-US")} of {total.toLocaleString("en-US")} · applied, not blocking
          {total > all.length && " · the Exception Report lists all"}
        </span>
        {!preview && all.length > n && <Button size="sm" onClick={() => setN(n + 100)}>Show more</Button>}
        {!preview && (
          <Button size="sm" className="ml-auto" onClick={() => downloadText("ead-exceptions.csv", csv([["Category", "Dataset", "Loan", "Customer", "Field", "Value", "Issue", "Action"], ...all.map((r) => [r.group, r.dataset, r.loan, r.customer, r.field, r.value, r.issue, r.action])]))}>
            <Download strokeWidth={1.5} className="size-3.5" /> Download CSV
          </Button>
        )}
      </div>
      {preview && focus && (
        <div className="m-4 mt-0 border border-line p-4">
          <div className="flex flex-wrap items-center gap-3">
            <p className="font-ui text-sm font-medium text-ink">{focus.loan.id} · Capped at outstanding</p>
            <button type="button" onClick={() => onLoan(focus.loan.id)} className="ml-auto inline-flex items-center gap-1 font-mono text-[0.68rem] tracking-[0.05em] text-blue uppercase hover:underline focus-visible:outline-2 focus-visible:outline-blue">
              View loan steps <ArrowRight strokeWidth={1.5} className="size-3.5" />
            </button>
          </div>
          <dl className="mt-2 grid gap-x-6 gap-y-1 font-ui text-sm sm:grid-cols-2">
            {[["ECL before cap", focus.before], ["Removed", focus.removed], ["Outstanding", focus.loan.outstanding]].map(([k, v]) => (
              <div key={k as string} className="flex justify-between gap-3"><dt className="text-body">{k}</dt><dd className="font-mono text-[0.78rem] tabular-nums">{(v as number).toLocaleString("en-US", { minimumFractionDigits: 2 })}</dd></div>
            ))}
            <div className="flex justify-between gap-3"><dt className="text-body">Written to</dt><dd>Exception Report · ECL cap</dd></div>
          </dl>
        </div>
      )}
    </section>
  );
}
