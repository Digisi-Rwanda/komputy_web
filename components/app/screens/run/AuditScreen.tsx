"use client";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Download, RotateCw, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/app/atoms/Button";
import { Avatar } from "@/components/app/atoms/Misc";
import { Banner, SummaryStrip } from "@/components/app/molecules/Cards";
import { CheckRow } from "@/components/app/molecules/Checks";
import { toast } from "@/components/app/molecules/Toast";
import { Cell, linkCls } from "@/components/app/screens/ecl/parts";
import { inputDownload, useBundle, useRebuildWorkbooks, useRun } from "@/lib/hooks/ecl-runs";
import { useAudit, useInputs, useMethodology, useOutputs, useReconciliation } from "@/lib/hooks/ecl-results";
import { Fact, GRID, RunHeader, downloadCsv, downloadOutput, gate, toastError } from "./parts";

export const AUDIT_TABS = { reconciliation: "Reconciliation", inputs: "Inputs", methodology: "Methodology", outputs: "Outputs", audit: "Audit trail" } as const;
type Tab = keyof typeof AUDIT_TABS;
const KIND = { PD: "bg-wash text-blue", LGD: "bg-s1-wash text-s1-ink", EAD: "bg-off-wash text-ink" } as const;
const Empty = ({ children }: { children: React.ReactNode }) => <p className="font-ui text-sm text-body">{children}</p>;

/** P30: reconciliation, inputs, methodology, outputs and audit trail, one tab at a time (?tab=…, default audit). */
export function AuditScreen({ id, tab }: { id: string; tab: Tab }) {
  const run = useRun(id);
  const inputs = useInputs(id, tab === "inputs");
  const meth = useMethodology(id, tab === "methodology");
  const recon = useReconciliation(id, tab === "reconciliation");
  const outputs = useOutputs(id, tab === "outputs");
  const audit = useAudit(id, tab === "audit");
  const bundle = useBundle();
  const rebuild = useRebuildWorkbooks(id);
  const current = { inputs, methodology: meth, reconciliation: recon, outputs, audit }[tab];
  const g = gate([run, current]);
  if (g) return g;
  const r = run.data!;
  const computed = r.totalEcl != null;
  const zipInputs = () => (toast("Preparing the inputs bundle…"), bundle.mutate({ runId: id, kind: "inputs" }, { onSuccess: (ok) => toast(ok ? "Inputs downloaded" : "Still building. It will appear in Reports."), onError: toastError }));

  return (
    <div className="mx-auto max-w-[1400px]">
      <RunHeader run={r} status={r.status} active={tab} exceptions={r.exceptions} reconciliation={r.reconciliation}
        meta={`Engine ${r.engine} · reporting ${r.reportingDate} · ${r.currency} · ${r.loans == null ? "not computed" : `${r.loans.toLocaleString("en-US")} loans`} · by ${r.author.name}`} />

      {tab === "inputs" && inputs.data && (
        <div className="mt-4 grid max-w-3xl gap-3">
          {inputs.data.some((f) => f.warn) && (
            <Banner tone="warning" action={<Link href={`/ecl/runs/${id}/exceptions`} className={linkCls}>See exceptions <ArrowRight className="size-3.5" /></Link>}>
              This run was computed with <b>accepted warnings</b> on {inputs.data.filter((f) => f.warn).map((f) => f.kind).join(", ")}. They did not block the calculation.
            </Banner>
          )}
          <Cell title={`Input files · ${inputs.data.length}`} right={r.locked ? <span className="font-mono text-[0.66rem] tracking-[0.05em] text-body uppercase">Locked at sign-off</span> : undefined}>
            {inputs.data.length ? (
              <ul className="grid gap-2">
                {inputs.data.map((f) => (
                  <li key={f.id} className="flex flex-wrap items-center gap-3 border border-line p-3">
                    <span className={cn("grid size-10 shrink-0 place-items-center font-mono text-[0.72rem]", KIND[f.kind as keyof typeof KIND])}>{f.kind}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-ui text-sm font-medium text-ink" title={f.name}>{f.name}</p>
                      <p className="font-mono text-[0.66rem] text-body uppercase">{f.meta} · {f.at}</p>
                    </div>
                    <div className="text-right">
                      {f.failed ? <span className="inline-flex h-6 items-center gap-1 border border-bad/30 bg-s3-wash px-2 font-mono text-[0.64rem] text-bad uppercase"><TriangleAlert aria-hidden className="size-3" />Failed checks</span>
                        : f.warn ? <span className="inline-flex h-6 items-center gap-1 border border-s2/30 bg-s2-wash px-2 font-mono text-[0.64rem] text-s2-ink uppercase"><TriangleAlert aria-hidden className="size-3" />Warnings accepted</span>
                        : <span className="inline-flex h-6 items-center gap-1 border border-s1/30 bg-s1-wash px-2 font-mono text-[0.64rem] text-s1-ink uppercase"><CheckCircle2 aria-hidden className="size-3" />Clean</span>}
                      <p className="mt-1 font-mono text-[0.66rem] text-subtle">sha256 {f.sha}</p>
                    </div>
                    <Button variant="icon" aria-label={`Download ${f.name}`} onClick={() => inputDownload(id, f.id).catch(toastError)}><Download strokeWidth={1.5} className="size-4" /></Button>
                  </li>
                ))}
              </ul>
            ) : <Empty>No files uploaded yet.</Empty>}
            <dl className={cn(GRID, "mt-3 grid-cols-2 sm:grid-cols-3")}>
              <Fact label="Reporting date">{r.reportingDate || "-"}</Fact>
              <Fact label="Currency">{r.currency}</Fact>
              <Fact label="Engine">{r.engine}</Fact>
            </dl>
            {inputs.data.length > 0 && <Button variant="secondary" onClick={zipInputs} loading={bundle.isPending} className="mt-3 w-full justify-center border-blue text-blue">Download all inputs (.zip) <Download strokeWidth={1.5} className="size-3.5" /></Button>}
            <p className="mt-2 text-center font-mono text-[0.66rem] tracking-[0.05em] text-body uppercase">Re-running on these files reproduces this run exactly</p>
          </Cell>
        </div>
      )}

      {tab === "methodology" && meth.data && (() => {
        const m = meth.data;
        return (
          <div className="mt-4 grid max-w-3xl gap-3">
            <Cell>
              <div className="flex items-start gap-3">
                <span aria-hidden className="grid size-10 place-items-center bg-blue font-mono text-white">v</span>
                <div>
                  <h2 className="font-display text-xl tracking-[-0.02em] text-ink">Engine {m.engine}</h2>
                  <p className="font-mono text-[0.66rem] text-body uppercase">Released {m.released} · {m.currency}{m.combinePdFiles ? " · PD files combined" : ""}</p>
                </div>
              </div>
              <pre className="mt-3 overflow-x-auto border border-line bg-fill p-4 font-mono text-[0.8rem] leading-relaxed text-ink">{`ECL = Σt EADt × Marginal PDt × LGD × DFt
DFt = (1 + EIR)^(−t/12)
t = 1…12 for Stage 1 · lifetime for Stage 2 and 3
LGD = 1 − discounted collateral ÷ EAD, after cure`}</pre>
            </Cell>
            <Cell title="Parameters used">
              {([["Stages", m.stages], ["Thresholds", m.thresholds], [`Segments · ${m.segments.length}`, m.segments.map((s) => [s, ""] as [string, string])], ["Collateral haircuts · time to realise", m.haircuts], ["Input hashes", m.hashes]] as [string, [string, string][]][])
                .filter(([, rows]) => rows.length).map(([h, rows]) => (
                  <table key={h} className="mb-3 w-full border border-line font-mono text-[0.8rem] text-ink last:mb-0">
                    <caption className="border border-b-0 border-line bg-fill px-3 py-2 text-left font-mono text-[0.68rem] tracking-[0.05em] uppercase">{h}</caption>
                    <tbody>{rows.map(([k, v]) => <tr key={k} className="border-b border-line last:border-b-0"><th scope="row" className="w-1/2 border-r border-line px-3 py-1.5 text-left font-normal break-words">{k}</th><td className="px-3 py-1.5 break-all">{v}</td></tr>)}</tbody>
                  </table>
                ))}
              <p className="mt-2 text-center font-mono text-[0.66rem] tracking-[0.05em] text-body uppercase">Parameters are a snapshot at compute · later setup changes don&apos;t affect this run</p>
            </Cell>
          </div>
        );
      })()}

      {tab === "reconciliation" && recon.data && (() => {
        const c = recon.data, passed = c.filter((x) => x.status === "pass").length;
        return (
          <div className="mt-4 grid max-w-3xl gap-3">
            {c.length ? <>
              <SummaryStrip passed={passed} review={0} blocking={c.length - passed}>{passed === c.length ? "Totals tie out at every level" : `${c.length - passed} check${c.length - passed === 1 ? "" : "s"} didn't tie out`}</SummaryStrip>
              <Cell title={`Reconciliation · ${passed} / ${c.length}`}>
                {c.map((x) => (
                  <div key={x.code}>
                    <CheckRow code={x.code} title={x.title} body={x.body} status={x.status} />
                    {x.detail.length > 0 && (
                      <dl className="mb-2 ml-8 grid grid-cols-[1fr_auto] gap-x-4 font-mono text-[0.72rem] text-body tabular-nums">
                        {x.detail.map(([k, v]) => <div key={k} className="contents"><dt>{k}</dt><dd className="text-right text-ink">{v}</dd></div>)}
                      </dl>
                    )}
                  </div>
                ))}
                <Link href={`/ecl/runs/${id}/results`} className={cn(linkCls, "mt-3")}>Explore the totals <ArrowRight className="size-3.5" /></Link>
              </Cell>
            </> : <Cell title="Reconciliation"><Empty>{computed ? "The engine didn't record reconciliation checks for this run." : "Checks run when the run computes."}</Empty></Cell>}
          </div>
        );
      })()}

      {tab === "outputs" && outputs.data && (
        <Cell className="mt-4 max-w-3xl" title={`Outputs · ${outputs.data.length}`}
          right={computed ? <Button size="sm" loading={rebuild.isPending} onClick={() => rebuild.mutate(undefined, { onSuccess: () => toast("Rebuilding the workbooks. The list refreshes when they're ready."), onError: toastError })}>Rebuild <RotateCw strokeWidth={1.5} className="size-3.5" /></Button> : undefined}>
          {outputs.data.length ? (
            <ul className="grid gap-2">
              {outputs.data.map((o) => (
                <li key={o.id} className="flex items-center gap-3 border border-line p-3">
                  <div className="min-w-0 flex-1"><p className="truncate font-ui text-sm font-medium text-ink" title={o.name}>{o.name}</p><p className="font-mono text-[0.66rem] text-body uppercase">{o.meta}</p></div>
                  <Button size="sm" onClick={() => downloadOutput(id, o.kind)} aria-label={`Download ${o.name}`}>Download <Download strokeWidth={1.5} className="size-3.5" /></Button>
                </li>
              ))}
            </ul>
          ) : <Empty>{computed ? "No output workbooks yet. Rebuild them if the engine skipped this step." : "Output workbooks appear once the run computes."}</Empty>}
          {r.status !== "signed_off" && computed && <p className="mt-3 font-ui text-xs text-body">The board pack and journals are generated in <Link href="/ecl/reports" className="text-blue underline">Reports</Link> after sign-off.</p>}
        </Cell>
      )}

      {tab === "audit" && audit.data && (
        <Cell className="mt-4 max-w-3xl" title={`Audit trail · ${audit.data.length} events`}
          right={audit.data.length > 0 && <Button size="sm" onClick={() => downloadCsv(`${r.ref}-audit.csv`, ["Actor", "Action", "Detail", "At"], audit.data!.map((e) => [e.actor, e.action, e.sub, e.at]))}>Export CSV <Download strokeWidth={1.5} className="size-3.5" /></Button>}>
          {audit.data.length ? (
            <ol className="mt-2">
              {audit.data.map((e, i) => (
                <li key={e.id} className="relative flex items-start gap-3 border-b border-line py-3 last:border-b-0">
                  {i < audit.data!.length - 1 && <span aria-hidden className="absolute top-6 -bottom-3 left-[5px] w-px bg-line-blue" />}
                  <span aria-hidden className={cn("relative mt-2 size-[11px] shrink-0", i === audit.data!.length - 1 ? "bg-blue" : "bg-blue/70")} />
                  {e.system ? <span className="grid size-8 shrink-0 place-items-center border border-line-2 font-mono text-[0.66rem] text-body">SYS</span> : <Avatar name={e.actor} size={32} tone="grey" />}
                  <div className="min-w-0 flex-1 font-ui text-sm">
                    <p className="font-medium break-words text-ink">{e.action}</p>
                    <p className="text-xs break-words text-body">{e.actor ? `${e.actor} · ` : ""}{e.sub}</p>
                  </div>
                  <time className="shrink-0 font-mono text-[0.72rem] text-ink tabular-nums">{e.at}</time>
                </li>
              ))}
            </ol>
          ) : <Empty>No audit events recorded for this run yet.</Empty>}
          <p className="mt-3 border-t border-line pt-3 font-mono text-[0.66rem] tracking-[0.05em] text-body uppercase">Events are append-only · the workspace audit log verifies the hash chain</p>
        </Cell>
      )}
    </div>
  );
}
