"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowRight, CheckCircle2, FileText } from "lucide-react";
import { cn } from "@/lib/cn";
import { Label } from "@/components/app/atoms/Misc";
import { AcceptBox } from "@/components/app/molecules/Checks";
import { C, SegmentBar, fmtCompact } from "@/components/app/charts";
import { useState } from "react";
import { toast } from "@/components/app/molecules/Toast";
import { useDefaults, useSetup } from "@/lib/hooks/ecl-module";
import { useQuota } from "@/lib/hooks/ecl-runs";
import { useCompute, usePd, usePreviews, withRun } from "@/lib/hooks/ecl-wizard";
import { dayLabel, stamp } from "@/lib/app/adapters/wizard";
import { Section, WizardFooter, WizardGate, WizardHeader, useWizard } from "./wizard";
import { Chip } from "./parts";

const mono = "font-mono text-[0.68rem] tracking-[0.05em] text-body uppercase";
const money = (v: number) => v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const BAR: Record<string, string> = { blue: C.blue, s2: C.s2, off: "#C5D3D1", s1: C.s1 };

/** P22 · Review inputs before computing. Confirm unlocks Start computation (POST compute, 202). */
export function ReviewScreen() {
  return (
    <WizardGate>
      <Review />
    </WizardGate>
  );
}

function Review() {
  const { id, run, dto } = useWizard();
  const d = run!;
  const router = useRouter();
  const { lgd, ead } = usePreviews(dto);
  const pd = usePd(id, dto, d.pd.checks, d.pd.phase === "accepted");
  const quota = useQuota();
  const setup = useSetup();
  const defaults = useDefaults();
  const compute = useCompute(id);
  const [confirmed, setConfirmed] = useState(false);
  const q = quota.data;
  const remaining = q && !q.unlimited ? q.limit! - q.used : Infinity;
  const steps = [["PD", d.pd, "pd"], ["LGD", d.lgd, "lgd"], ["EAD", d.ead, "ead"]] as const;
  // Earlier steps must be accepted before compute; each gap links back to its step.
  const missing = steps.filter(([, ds]) => ds.phase !== "accepted").map(([k, ds, seg]) => [
    ds.phase === "empty" ? `${k} file not uploaded` : ds.phase === "review" ? `${k} review items not accepted` : ds.phase === "blocking" ? `${k} has blocking checks` : `${k} still being checked`,
    withRun(`/ecl/runs/new/${seg}`, id),
  ]);
  const computing = d.status === "computing";
  const blocked = computing ? false : !d.editable ? `${d.ref} is ${d.status.replace("-", " ")}; it can't be computed again here` : missing.length ? `Finish ${missing.map((m) => m[0].split(" ")[0]).join(", ")} first` : !confirmed ? "Tick 'I confirm these inputs' to start" : remaining <= 0 ? "No runs left this month" : false;
  const warn = (ds: typeof d.pd) => ds.checks.filter((c) => c.status === "review").map((c) => c.code);
  const recOk = ead?.reconciliation.filter((r) => r.passed).length ?? 0;
  const fileDate = ead?.reportingDate ?? null;
  const tiles = [
    { code: "PD", title: "Probability of Default", seg: "pd", ds: d.pd, lines: [`${(d.pd.rows ?? 0).toLocaleString("en-US")} rows · ${pd?.segments.length ?? 0} segments`, pd?.period ? `Period ${pd.period}` : ""] },
    { code: "LGD", title: "Loss Given Default", seg: "lgd", ds: d.lgd, lines: lgd ? [`${lgd.loanCount.toLocaleString("en-US")} loans · ${lgd.customers.toLocaleString("en-US")} customers · ${lgd.collateral.length} collateral types`, `Collateral ${money(lgd.collateral.reduce((a, c) => a + c.value, 0))} · discounted ${money(lgd.coverage.discounted)}`] : [] },
    { code: "EAD", title: "Exposure at Default", seg: "ead", ds: d.ead, lines: ead ? [`${ead.loanCount.toLocaleString("en-US")} loans · outstanding ${money(ead.totals.outstanding)}`, `Reporting date ${dayLabel(d.date || fileDate)} · ${d.date ? "from run details" : "from the file"}`] : [] },
  ].map((t) => ({
    ...t, href: withRun(`/ecl/runs/new/${t.seg}`, id), files: t.ds.files, warn: warn(t.ds), accepted: t.ds.phase === "accepted",
    ok: `${t.ds.counts.passed} passed · ${t.ds.counts.block} blocking${t.code === "EAD" && ead ? ` · reconciliation ${recOk} / ${ead.reconciliation.length}` : ""}`,
  }));
  const warnCount = tiles.reduce((a, t) => a + t.warn.length, 0);
  const groups = ead?.exceptionGroups ?? [];
  const exceptionsTotal = ead?.exceptionsTotal ?? 0;
  const est = ead?.totals;
  const coverage = lgd?.coverage;
  const reviewer = defaults.data?.reviewers.find((r) => r.id === defaults.data?.reviewerId)?.name;
  const start = () =>
    computing
      ? router.push(withRun("/ecl/runs/new/compute", id))
      : compute.mutate(undefined, {
          onSuccess: () => router.push(withRun("/ecl/runs/new/compute", id)),
          onError: (e) => toast(e.message),
        });
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <WizardHeader at="review" caption="Confirm inputs" />
      <div className="flex flex-wrap items-end gap-4">
        <div className="mr-auto">
          <Label as="p" className="flex items-center gap-2 text-blue"><span aria-hidden className="size-2 bg-blue" /> Step 2 of 4</Label>
          <h2 className="mt-1 font-display text-[1.9rem] leading-tight tracking-[-0.03em] text-ink">Review inputs before computing</h2>
          <p className="font-ui text-sm text-body">Everything below is what the engine will use. Nothing is computed until you start.</p>
        </div>
        <p className={cn(mono, "text-ink")}>Saved {stamp(new Date(d.updatedAt).toISOString())} · {missing.length ? `${3 - missing.length} of 3 datasets ready` : "all files valid"}</p>
      </div>

      {missing.length > 0 && (
        <div role="alert" className="flex flex-wrap items-center gap-3 border border-s2/30 bg-s2-wash px-4 py-3 font-ui text-sm text-ink">
          <AlertTriangle aria-hidden strokeWidth={1.5} className="size-5 text-s2" />
          {missing.map(([t, href]) => (
            <Link key={t} href={href} className="underline underline-offset-4 hover:text-blue">{t} →</Link>
          ))}
        </div>
      )}

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-3">
        {tiles.map((t) => (
          <Section key={t.code} aria-labelledby={`t-${t.code}`} className="flex flex-col">
            <div className="flex items-center gap-3 border-b border-line px-4 py-3">
              <span className="grid h-8 min-w-10 place-items-center bg-blue px-1.5 font-mono text-[0.72rem] text-white">{t.code}</span>
              <h3 id={`t-${t.code}`} className="flex-1 font-ui text-[0.95rem] font-medium text-ink">{t.title}</h3>
              <Link href={t.href} aria-label={`Edit ${t.title}`} className="inline-flex items-center gap-1 font-mono text-[0.7rem] tracking-[0.05em] text-blue uppercase hover:underline">
                Edit <ArrowRight strokeWidth={1.5} className="size-3.5" />
              </Link>
            </div>
            <ul className="grid grid-cols-[minmax(0,1fr)] gap-1.5 border-b border-line px-4 py-3">
              {t.files.map((f) => (
                <li key={f.id} className="flex min-w-0 items-center gap-2 font-ui text-[0.82rem] text-ink" title={f.name}>
                  <FileText aria-hidden strokeWidth={1.5} className="size-4 shrink-0 text-body" />
                  <span className="truncate">{f.name} · <span className="font-mono text-[0.72rem] text-body">sha256 {f.hash}</span></span>
                </li>
              ))}
              {!t.files.length && <li className="font-ui text-[0.82rem] text-body">No file yet</li>}
            </ul>
            <div className="grid grid-cols-[minmax(0,1fr)] gap-1 border-b border-line px-4 py-3">
              {t.lines.filter(Boolean).map((l) => <p key={l} className={cn(mono, "text-ink tabular-nums break-words")}>{l}</p>)}
            </div>
            <div className="mt-auto grid justify-items-start gap-2 px-4 py-3">
              {t.warn.length ? (
                <span className="flex flex-wrap items-center gap-2">
                  <Chip tone={t.accepted ? "amber" : "red"}>
                    <AlertTriangle aria-hidden strokeWidth={2} className="size-3" />
                    {t.warn.length} {t.accepted ? "accepted" : "unaccepted"} warning{t.warn.length > 1 ? "s" : ""}
                  </Chip>
                  <span className={cn(mono, "break-words")}>({t.warn.join(", ")})</span>
                </span>
              ) : (
                <Chip tone="green"><CheckCircle2 aria-hidden strokeWidth={2} className="size-3" /> No warnings</Chip>
              )}
              {t.accepted || t.ds.counts.passed ? (
                <Chip tone={t.ds.counts.block ? "red" : "green"}><CheckCircle2 aria-hidden strokeWidth={2} className="size-3" /> {t.ok}</Chip>
              ) : (
                <Chip tone="grey">Not checked yet</Chip>
              )}
            </div>
          </Section>
        ))}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Section aria-labelledby="exc-h" className="p-4">
          <div className="flex flex-wrap items-center gap-3">
            <h3 id="exc-h" className="flex items-center gap-2 font-mono text-[0.78rem] tracking-[0.05em] text-ink uppercase">
              <span aria-hidden className="size-2 bg-blue" /> Exceptions that will be written to the report · {exceptionsTotal}
            </h3>
            <Link href={withRun("/ecl/runs/new/ead?step=exceptions", id)} className="ml-auto inline-flex items-center gap-1 font-mono text-[0.7rem] tracking-[0.05em] text-blue uppercase hover:underline">
              Preview exception report <ArrowRight strokeWidth={1.5} className="size-3.5" />
            </Link>
          </div>
          {!exceptionsTotal && <p className="mt-4 font-ui text-sm text-body">{ead ? "No exceptions. Every row is used as it is." : "Available once the EAD file is checked."}</p>}
          <div aria-hidden className={cn("mt-4 flex h-9 bg-line", !exceptionsTotal && "hidden")}>
            {groups.map((g) => <span key={g.key} style={{ width: `${(g.count / exceptionsTotal) * 100}%`, background: BAR[g.color] }} />)}
          </div>
          <table className="mt-3 w-full font-ui text-sm text-ink">
            <caption className="sr-only">Exceptions by category</caption>
            <thead className="sr-only"><tr><th scope="col">Category</th><th scope="col">Rows</th><th scope="col">Share</th></tr></thead>
            <tbody>
              {groups.map((g) => (
                <tr key={g.key} className="border-b border-line">
                  <th scope="row" className="py-2 text-left font-normal"><span className="flex items-center gap-2"><span aria-hidden className="size-2.5" style={{ background: BAR[g.color] }} />{g.label}</span></th>
                  <td className="py-2 text-right font-mono text-[0.78rem] tabular-nums">{g.count}</td>
                  <td className="py-2 text-right font-mono text-[0.78rem] tabular-nums">{((g.count / exceptionsTotal) * 100).toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className={cn(mono, "mt-3")}>Exceptions are applied, not blocking · each row states the action taken</p>
        </Section>
        <Section aria-labelledby="est-h" className="border-dashed border-line-blue p-4">
          <Chip tone="grey">Provisional · not saved</Chip>
          <h3 id="est-h" className="mt-3 font-ui text-sm font-medium text-ink">Estimated total ECL</h3>
          {est ? (
            <>
              <p className="mt-1 font-display text-[2.6rem] leading-none tracking-[-0.03em] break-words text-ink tabular-nums">{d.currency} {fmtCompact(est.ecl)}</p>
              <p className="mt-2 font-ui text-sm text-body tabular-nums">
                {est.loans.toLocaleString("en-US")} loans · coverage {(est.coverage * 100).toFixed(2)}% · exposure {d.currency} {fmtCompact(est.outstanding)}
              </p>
            </>
          ) : (
            <p className="mt-2 font-ui text-sm text-body">Available once the EAD file is checked.</p>
          )}
          {coverage && coverage.outstanding > 0 && (
            <div className="mt-4">
              <SegmentBar
                title="Exposure by collateral coverage"
                format={(v) => `${((v / coverage.outstanding) * 100).toFixed(0)}%`}
                data={coverage.split.map((x) => ({ label: x.label, value: x.amount, color: BAR[x.color] }))}
              />
            </div>
          )}
          <p className="mt-3 font-ui text-xs text-body">From the EAD check run. Compute recalculates every figure from the files above.</p>
        </Section>
      </div>

      <Section aria-labelledby="set-h">
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <h3 id="set-h" className="flex items-center gap-2 font-mono text-[0.78rem] tracking-[0.05em] text-ink uppercase"><span aria-hidden className="size-2 bg-blue" /> Run settings</h3>
          <Link href={withRun("/ecl/runs/new", id)} className="ml-auto inline-flex items-center gap-1 font-mono text-[0.7rem] tracking-[0.05em] text-blue uppercase hover:underline">
            Edit details <ArrowRight strokeWidth={1.5} className="size-3.5" />
          </Link>
        </div>
        <dl className="grid font-ui text-sm md:grid-cols-2">
          {([
            ["Name", d.name],
            ["Engine", d.engine],
            ["Reporting date", d.date ? dayLabel(d.date) : fileDate ? `${dayLabel(fileDate)} (from the EAD file)` : "From the EAD file"],
            ["Segments", pd?.segments.map((x) => x.segment).join(", ") || "From the files"],
            ["Currency", d.currency],
            ["Thresholds", setup.data ? `${setup.data.thresholds.length} rules from setup` : "…"],
            ["Default reviewer", reviewer ?? "Chosen when you submit"],
            ["Prepared by", d.createdBy],
          ] as [string, string][]).map(([k, v]) => (
            <div key={k} className="grid grid-cols-[9rem_minmax(0,1fr)] border-b border-line md:odd:border-r">
              <dt className="border-r border-line px-4 py-2.5 font-mono text-[0.68rem] tracking-[0.05em] text-body uppercase">{k}</dt>
              <dd className="min-w-0 px-4 py-2.5 break-words text-ink">{v}</dd>
            </div>
          ))}
        </dl>
      </Section>

      {!computing && (
        <AcceptBox
          checked={confirmed}
          onChange={setConfirmed}
          label="I confirm these inputs and accepted actions"
          footnote="Starting computation records your confirmation in the audit trail"
        >
          {warnCount} review item{warnCount === 1 ? " was" : "s were"} accepted during upload. Starting computation locks these inputs and their sha256 hashes in the audit trail.
        </AcceptBox>
      )}

      <WizardFooter
        back={["/ecl/runs/new/ead", "EAD"]}
        nextLabel={computing ? "View progress" : "Start computation"}
        blocked={blocked}
        pending={compute.isPending}
        onNext={start}
        note={!q ? "" : q.unlimited ? "No monthly run limit" : `Uses 1 of ${Math.max(0, remaining)} remaining runs this month · ${q.used + 1} / ${q.limit}`}
      />
    </div>
  );
}
