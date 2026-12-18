"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, CheckCircle2, Download, Lock, RotateCcw } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/app/atoms/Button";
import { Field, Input, Select, Textarea } from "@/components/app/atoms/Field";
import { StatusChip } from "@/components/app/atoms/StatusChip";
import { EmptyState } from "@/components/app/molecules/Cards";
import { MacroStepper } from "@/components/app/molecules/Steppers";
import { Modal } from "@/components/app/molecules/Overlays";
import { toast } from "@/components/app/molecules/Toast";
import { useStepUp } from "@/lib/auth/step-up";
import { STEP_LABEL, currentPeriod, dateLabel, num, type JournalView } from "@/lib/app/adapters/leases";
import { errText, exportBatch, memberNameOf, openUrl, standardName, useBatch, useBatches, useClose, useCloseAction, useLeasesSetup, usePeriods, usePostBatch, useRegister, useRequestReport, useResolvePayment } from "@/lib/hooks/leases";
import { Cell, Failed, Loading, NUM, SectionTitle, TD, TH, fmt, leaseHref, when } from "./parts";
import { RunMonth } from "./RunMonth";

export function JournalTable({ j }: { j: JournalView }) {
  return (
    <div className="border border-l-4 border-s1/40 border-l-s1 bg-white">
      <div className="flex flex-wrap items-center gap-3 px-4 py-3">
        <h3 className="flex-1 font-mono text-[0.78rem] tracking-[0.04em] uppercase"><span aria-hidden className="mr-2 inline-block size-2 bg-blue" />{j.id} · {j.lines} lines · DR = CR {fmt(j.total)}</h3>
        {j.balanced ? <StatusChip status="approved">Balanced</StatusChip> : <StatusChip status="terminated">Out of balance</StatusChip>}
      </div>
      {j.rows.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] font-mono text-sm">
            <caption className="sr-only">{j.id} summary by account</caption>
            <thead><tr><th className={TH}>Account</th><th className={cn(TH, "text-right")}>DR</th><th className={cn(TH, "text-right")}>CR</th></tr></thead>
            <tbody>{j.rows.map((r, i) => <tr key={i}><td className={cn(TD, "max-w-80 truncate")} title={r.account}>{r.account}</td><td className={cn(TD, NUM)}>{r.dr ? fmt(r.dr) : "-"}</td><td className={cn(TD, NUM)}>{r.cr ? fmt(r.cr) : "-"}</td></tr>)}</tbody>
            <tfoot><tr className="font-medium"><td className={TD}>Total</td><td className={cn(TD, NUM)}>{fmt(j.total)}</td><td className={cn(TD, NUM)}>{fmt(j.total)}</td></tr></tfoot>
          </table>
        </div>
      ) : <p className="border-t border-line px-4 py-3 font-ui text-sm text-body">No lines in this batch.</p>}
    </div>
  );
}

const RESOLUTIONS = [["accepted", "Accept as paid"], ["accrue", "Accrue the difference"], ["event", "Record as lease event"], ["not_lease", "Not a lease payment"], ["variable", "Variable rent (expense)"]] as const;
type Resolution = (typeof RESOLUTIONS)[number][0];
const MATCH: Record<string, string> = { late: "Not paid yet", matched: "Matched", different: "Amount differs", missing: "Missing", unmatched: "Unmatched", extra: "Not scheduled" };

export function LeaseClose({ period: asked }: { period?: string }) {
  const periods = usePeriods();
  const [picked, setPicked] = useState(asked);
  const key = picked ?? currentPeriod(periods.data);
  const [generating, setGenerating] = useState(false);
  const close = useClose(key, generating);
  const setup = useLeasesSetup().data;
  const name = memberNameOf(setup);
  const act = useCloseAction(key ?? "");
  const resolve = useResolvePayment(key ?? "");
  const batch = useBatch(close.data?.batchCode);
  const post = usePostBatch();
  const report = useRequestReport();
  const stepUp = useStepUp();
  const [resolving, setResolving] = useState<{ pid: string; reference: string; resolution: Resolution; leaseCode: string | null; vendor: string } | null>(null);
  const [postOpen, setPostOpen] = useState(false);
  const [erpRef, setErpRef] = useState("");
  const [lockOpen, setLockOpen] = useState(false);
  const [lockText, setLockText] = useState("");
  const [reopenOpen, setReopenOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [exporting, setExporting] = useState(false);

  if (periods.isLoading || (key && close.isLoading)) return <Loading />;
  if (!key) return <EmptyState icon={Lock} title="No months open yet" className="mx-auto mt-8 max-w-xl" actions={<Button href="/leases/setup">Open settings</Button>}>Open your first month in Settings to start month-end.</EmptyState>;
  if (!close.data) return <Failed error={close.error} retry={() => close.refetch()} />;
  const c = close.data;
  const step = (id: string) => c.steps.find((s) => s.id === id);
  const posted = step("post")?.status === "done" || c.batchStatus === "posted";
  const run = (path: string, body: unknown, ok: string, token?: string) => act.mutateAsync({ path, body, token }).then(() => toast(ok)).catch((e) => toast(errText(e)));
  const doPost = () => {
    const code = c.batchCode!, ref = erpRef.trim();
    setPostOpen(false);
    stepUp((token) => post.mutateAsync({ code, erpRef: ref, token }).then(() => { toast(`${code} posted as ${ref}`); setErpRef(""); }).catch((e) => toast(errText(e))), `Post ${code} to the ledger as ${ref}.`);
  };
  const doLock = () => { setLockOpen(false); stepUp((token) => run("lock", { confirm: key }, `${c.label} locked`, token), `Lock ${c.long}. Later changes post as catch-ups.`); };

  return (
    <div className="mx-auto max-w-[1400px]">
      <header className="flex flex-wrap items-start gap-4">
        <Button variant="icon" href="/leases" aria-label="Back to leases" className="size-10"><ArrowLeft aria-hidden className="size-4" /></Button>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 font-mono text-[0.72rem] tracking-[0.06em] uppercase"><span aria-hidden className="size-2 bg-blue" />{standardName(setup)} · Month-end</p>
          <h1 className="font-display text-[30px] leading-tight tracking-[-0.03em] text-ink">Month-end · {c.long}</h1>
          <p className="font-ui text-sm text-body">{c.payments.length} payment{c.payments.length === 1 ? "" : "s"} in scope{c.started && <> · started by {name(c.startedBy)} {when(c.startedAt)}</>}</p>
        </div>
        <Select aria-label="Month" value={key} onChange={(e) => setPicked(e.target.value)} className="w-40">
          {(periods.data ?? []).map((p) => <option key={p.key} value={p.key}>{dateLabel(p.key)} · {p.status}</option>)}
        </Select>
        <span className="flex h-9 items-center border border-line-blue px-3 font-mono text-[0.72rem] text-blue uppercase">{c.locked ? "Locked" : c.periodStatus}</span>
      </header>

      {c.started && (
        <div className="mt-5 overflow-x-auto pb-1">
          <MacroStepper className="min-w-[860px]" steps={c.steps.map((s) => STEP_LABEL[s.id] ?? s.id)} current={c.current} caption={generating ? "Generating…" : undefined} />
        </div>
      )}

      <RunMonth c={c} onPost={() => setPostOpen(true)} onLock={() => setLockOpen(true)} onGenerating={(on) => { setGenerating(on); if (!on) { void close.refetch(); void batch.refetch(); } }} />
      {c.started && (
        <>
          <Cell className="mt-4">
            <SectionTitle right={<Button size="sm" loading={report.isPending} onClick={() => report.mutate({ kind: "close_checklist", period: c.period }, { onSuccess: (ok) => toast(ok ? "Checklist downloaded" : "Checklist queued. It will appear in Reports."), onError: (e) => toast(errText(e)) })}><Download aria-hidden className="size-3.5" />Checklist PDF</Button>}>Checklist</SectionTitle>
            <ol className="divide-y divide-line border-y border-line">
              {c.steps.map((s) => {
                const is = c.issues[s.id] ?? { errors: [], warnings: [] };
                const done = s.status === "done" || s.status === "warning";
                return (
                  <li key={s.id} className="flex flex-wrap items-start gap-3 py-2.5 font-ui text-sm">
                    <span aria-hidden className={cn("mt-1 size-3 shrink-0 border", done ? "border-s1 bg-s1" : s.status === "todo" ? "border-blue bg-blue" : "border-line-2")} />
                    <div className="min-w-0 flex-1">
                      <p className="text-ink">{STEP_LABEL[s.id] ?? s.id} <span className="ml-1 font-mono text-[0.64rem] text-body uppercase">{s.status}</span></p>
                      {s.doneAt && <p className="text-xs text-subtle">{name(s.doneBy)} · {when(s.doneAt)}</p>}
                      {s.note && <p className="text-xs text-body">{s.note}</p>}
                      {is.errors.map((e) => <p key={e} className="text-xs text-bad">{e}</p>)}
                      {is.warnings.map((w) => <p key={w} className="text-xs text-s2-ink">{w}</p>)}
                    </div>
                  </li>
                );
              })}
            </ol>
          </Cell>

          <Cell className="mt-3">
            <SectionTitle right={!c.locked && c.payments.length > 0 && <Button size="sm" loading={act.isPending && act.variables?.path === "payments/confirm-scheduled"} onClick={() => void run("payments/confirm-scheduled", { note: "" }, "Scheduled payments confirmed")}>Confirm all scheduled</Button>}>Payments · {c.label}</SectionTitle>
            {c.payments.length ? (
              <div className="-mx-5 overflow-x-auto">
                <table className="w-full min-w-[760px] font-ui text-sm">
                  <caption className="sr-only">{c.long} lease payments</caption>
                  <thead><tr><th className={TH}>Lease</th><th className={TH}>Vendor</th><th className={TH}>Date</th><th className={TH}>Reference</th><th className={cn(TH, "text-right")}>Expected</th><th className={cn(TH, "text-right")}>Paid</th><th className={TH}>Status</th></tr></thead>
                  <tbody>
                    {c.payments.map((p) => (
                      <tr key={p.id}>
                        <td className={TD}>{p.leaseId ? <Link href={leaseHref(p.leaseId)} className="font-mono text-blue hover:underline">{p.leaseCode}</Link> : <span className="text-subtle">-</span>}</td>
                        <td className={cn(TD, "max-w-48 truncate")}>{p.vendor}</td><td className={TD}>{dateLabel(p.date)}</td><td className={cn(TD, "font-mono text-xs")}>{p.reference}</td>
                        <td className={cn(TD, NUM)}>{p.currency && <span className="mr-1 text-xs text-subtle">{p.currency}</span>}{fmt(p.expected == null ? null : num(p.expected))}{p.expectedFunctional != null && <span className="block text-xs text-subtle">≈ {fmt(num(p.expectedFunctional))} at the month’s average rate</span>}</td>
                        <td className={cn(TD, NUM)}>{(p.currency || p.match === "unmatched") && p.paidIn && <span className="mr-1 text-xs text-subtle">{p.paidIn}</span>}{fmt(num(p.amount))}</td>
                        <td className={TD}>
                          {p.match === "matched" || p.resolution ? <StatusChip status="approved">{p.resolution ? RESOLUTIONS.find(([v]) => v === p.resolution)?.[1] ?? p.resolution : "Matched"}</StatusChip>
                            : c.locked ? <StatusChip status="pending">{MATCH[p.match] ?? p.match}</StatusChip>
                            : <Select aria-label={`Resolve ${p.reference}`} value="" className="h-8 w-48" onChange={(e) => {
                                const r = e.target.value as Resolution;
                                if (r === "accepted") resolve.mutate({ pid: p.id, resolution: r }, { onSuccess: () => toast(`${p.reference} resolved`), onError: (er) => toast(errText(er)) });
                                else setResolving({ pid: p.id, reference: p.reference, resolution: r, leaseCode: p.leaseCode, vendor: p.vendor });
                              }}>
                                <option value="" disabled>{MATCH[p.match] ?? p.match} · resolve…</option>{RESOLUTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                              </Select>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot><tr className="font-medium"><td className={TD} colSpan={5}>Total paid{c.payments.some((p) => p.currency) && <span className="ml-1 text-xs font-normal text-subtle">(in your currency)</span>}{c.unresolved > 0 && <span className="ml-2 font-mono text-xs text-s2-ink uppercase">{c.unresolved} to resolve</span>}</td><td className={cn(TD, NUM)}>{fmt(c.paymentsTotal)}</td><td className={TD} /></tr>
                    {c.paymentsVariable !== 0 && <tr><td className={cn(TD, "text-body")} colSpan={5}>Variable rent: an expense, not part of the lease liability <span className="text-xs text-subtle">(IFRS 16.38(b); {c.batchStatus === "draft" || !c.batchStatus ? "added to the journals when they’re approved" : "in the journals"})</span></td><td className={cn(TD, NUM)}>{fmt(c.paymentsVariable)}</td><td className={TD} /></tr>}
                    {c.paymentsFx !== 0 && <tr><td className={cn(TD, "text-body")} colSpan={5}>Exchange {c.paymentsFx > 0 ? "loss" : "gain"} on rent paid in your currency at the bank’s rate instead of the month’s average <span className="text-xs text-subtle">(IAS 21.28; {c.batchStatus === "draft" || !c.batchStatus ? "added to the journals when they’re approved" : "in the journals"})</span></td><td className={cn(TD, NUM)}>{fmt(Math.abs(c.paymentsFx))}</td><td className={TD} /></tr>}
                  </tfoot>
                </table>
              </div>
            ) : <p className="font-ui text-sm text-body">No payments are scheduled in {c.long}.</p>}
          </Cell>

          <div className="mt-3 grid gap-3 lg:grid-cols-[1.6fr_1fr]">
            <Cell>
              <SectionTitle right={c.batchStatus && <StatusChip status={c.batchStatus === "posted" ? "approved" : "pending"}>{c.batchStatus}</StatusChip>}>Journals</SectionTitle>
              {generating && <p aria-live="polite" className="mb-3 font-ui text-sm text-body">The engine is generating the batch…</p>}
              {batch.data ? <JournalTable j={batch.data} /> : <p className="font-ui text-sm text-body">{c.batchCode ? "Loading the batch…" : "Generate the journals to see the batch."}</p>}
              {c.batchCode && (
                <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border border-line p-4">
                  <div><Button loading={exporting} className="border-blue text-blue" onClick={() => { setExporting(true); void openUrl(exportBatch(c.batchCode!)).catch((e) => toast(errText(e))).finally(() => setExporting(false)); }}>Export <Download aria-hidden className="size-3.5" /></Button><p className="mt-1 font-mono text-[0.64rem] text-body">File for the GL</p></div>
                  <div className="text-right">
                    {posted ? <p className="flex items-center gap-2 font-ui text-sm text-s1-ink"><CheckCircle2 aria-hidden className="size-4" />Posted{batch.data?.erpRef && <> · {batch.data.erpRef}</>}</p>
                      : <p className="font-ui text-sm text-body">Not posted yet</p>}
                  </div>
                </div>
              )}
            </Cell>
            <div className="grid content-start gap-3">
              {c.reconciliations.length > 0 && (
                <Cell>
                  <SectionTitle>Reconciliation</SectionTitle>
                  <ul className="grid gap-2 font-ui text-sm">{c.reconciliations.map((r) => <li key={r.id} className="flex items-start justify-between gap-2"><span className="min-w-0">{r.label}</span>{r.ok ? <StatusChip status="approved">OK</StatusChip> : <span className="font-mono text-xs text-bad tabular-nums">Δ {fmt(num(r.diff))}</span>}</li>)}</ul>
                </Cell>
              )}
              <Cell>
                <SectionTitle right={<Lock aria-hidden className="size-4" />}>Lock period</SectionTitle>
                <p className="font-ui text-sm text-body">Locks {c.long}. Changes after this post as catch-ups in the next period.</p>
                {c.locked ? (
                  <>
                    <p className="mt-3 flex items-center gap-2 font-ui text-sm text-s1-ink"><Check aria-hidden className="size-4" />{c.long} locked</p>
                    <Button className="mt-3 w-full justify-center" onClick={() => setReopenOpen(true)}><RotateCcw aria-hidden className="size-3.5" />Reopen</Button>
                  </>
                ) : <p className="mt-3 font-ui text-sm text-subtle">{posted ? "Ready to lock: use the panel at the top." : "Post the journals first."}</p>}
                <p className="mt-4 border-t border-line pt-3 text-center font-mono text-[0.64rem] tracking-[0.04em] text-body uppercase">Every step is recorded in the audit trail</p>
              </Cell>
            </div>
          </div>
        </>
      )}

      <JournalHistory current={key} onOpen={setPicked} />

      {resolving && <ResolveDialog it={resolving} onClose={() => setResolving(null)} onSave={(b) => resolve.mutate({ pid: resolving.pid, ...b }, { onSuccess: () => { toast(`${resolving.reference} resolved`); setResolving(null); }, onError: (er) => toast(errText(er)) })} saving={resolve.isPending} />}
      <Modal open={postOpen} onOpenChange={setPostOpen} title={`Post ${c.batchCode}`} description="Enter the document reference from your ERP. You’ll confirm it’s you next.">
        <form className="mt-4 grid gap-3" onSubmit={(e) => { e.preventDefault(); if (erpRef.trim()) doPost(); }}>
          <Field label="ERP reference"><Input autoFocus maxLength={100} value={erpRef} onChange={(e) => setErpRef(e.target.value)} placeholder="e.g. SAP 5100004412" className="font-mono" /></Field>
          <Button type="submit" variant="primary" loading={post.isPending} disabled={!erpRef.trim()} className="justify-center">Post journals</Button>
        </form>
      </Modal>
      <Modal open={lockOpen} onOpenChange={(o) => { setLockOpen(o); if (!o) setLockText(""); }} title={`Lock ${c.long}?`} description={`Type ${key} to confirm. Changes after this post as catch-ups.`}>
        <form className="mt-4 grid gap-3" onSubmit={(e) => { e.preventDefault(); if (lockText === key) doLock(); }}>
          <Input autoFocus aria-label="Period to lock" value={lockText} onChange={(e) => setLockText(e.target.value)} placeholder={key} className="font-mono" />
          <Button type="submit" variant="primary" disabled={lockText !== key} className="justify-center">Lock period</Button>
        </form>
      </Modal>
      <Modal open={reopenOpen} onOpenChange={setReopenOpen} title={`Reopen ${c.long}?`} description="Only administrators can reopen. The reason goes to the audit trail.">
        <form className="mt-4 grid gap-3" onSubmit={(e) => { e.preventDefault(); setReopenOpen(false); const r = reason.trim(); stepUp((token) => run("reopen", { reason: r }, `${c.label} reopened`, token).then(() => setReason("")), `Reopen ${c.long}.`); }}>
          <Field label="Reason"><Textarea autoFocus rows={3} maxLength={2000} value={reason} onChange={(e) => setReason(e.target.value)} /></Field>
          <Button type="submit" variant="primary" disabled={!reason.trim()} className="justify-center">Reopen period</Button>
        </form>
      </Modal>
    </div>
  );
}

const RESOLVE_HELP: Record<string, string> = {
  accrue: "The rent stays owed in payables until it is paid.",
  event: "Something in the lease changed. Record the change on the lease too, so the schedule follows it.",
  not_lease: "This payment is left out of the lease figures.",
  variable: "Rent that depends on sales or use (IFRS 16.27). The part above the scheduled rent is an expense of this month, not part of the lease liability, and it is reported as variable lease payments (53(e)).",
};

/** A resolution other than "accept": a note for the audit trail and, for variable rent with no lease, the lease it is for. */
function ResolveDialog({ it, onClose, onSave, saving }: { it: { reference: string; resolution: Resolution; leaseCode: string | null; vendor: string }; onClose: () => void; onSave: (b: { resolution: Resolution; note: string; leaseId?: string }) => void; saving: boolean }) {
  const [note, setNote] = useState("");
  const [leaseId, setLeaseId] = useState("");
  const pickLease = it.resolution === "variable" && !it.leaseCode;
  const leases = useRegister({ view: "active", pageSize: 500 }, pickLease).data?.raw ?? [];
  const label = RESOLUTIONS.find(([v]) => v === it.resolution)?.[1] ?? it.resolution;
  return (
    <Modal open onOpenChange={(o) => { if (!o) onClose(); }} title={`${label}: ${it.reference}`} description={RESOLVE_HELP[it.resolution]}>
      <form className="mt-4 grid gap-3" onSubmit={(e) => { e.preventDefault(); if (note.trim()) onSave({ resolution: it.resolution, note: note.trim(), ...(pickLease && leaseId ? { leaseId } : {}) }); }}>
        {pickLease && (
          <Field label="Lease" hint={`Leave it to Komputy to find the lease from the landlord (${it.vendor}) when only one lease is with them.`}>
            <Select value={leaseId} onChange={(e) => setLeaseId(e.target.value)}>
              <option value="">Find it from the landlord</option>
              {leases.map((l) => <option key={l.id} value={l.id}>{l.code} · {l.name}{l.counterparty ? ` · ${l.counterparty}` : ""}</option>)}
            </Select>
          </Field>
        )}
        <Field label="Note" hint="Goes to the audit trail."><Textarea autoFocus rows={3} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
        <Button type="submit" variant="primary" loading={saving} disabled={!note.trim()} className="justify-center">Resolve payment</Button>
      </form>
    </Modal>
  );
}

/** Every month's journal batch in one list (this replaces the separate Journals page): open a month to post, export or reopen it. */
function JournalHistory({ current, onOpen }: { current: string; onOpen: (period: string) => void }) {
  const list = useBatches();
  const name = memberNameOf(useLeasesSetup().data);
  const rows = list.data ?? [];
  if (!rows.length) return null;
  return (
    <Cell className="mt-3">
      <SectionTitle>Journals by month</SectionTitle>
      <div className="-mx-5 overflow-x-auto">
        <table className="w-full min-w-[640px] font-ui text-sm">
          <caption className="sr-only">Journal batches by month</caption>
          <thead><tr><th className={TH}>Month</th><th className={TH}>Batch</th><th className={cn(TH, "text-right")}>DR = CR</th><th className={TH}>ERP ref</th><th className={TH}>Status</th><th className={TH}><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>{rows.map((j) => (
            <tr key={j.id} className={cn(j.period === current && "bg-wash")}>
              <td className={TD}>{dateLabel(j.period)}</td><td className={cn(TD, "font-mono text-xs")}>{j.code}</td><td className={cn(TD, NUM)}>{fmt(num(j.total))}</td><td className={cn(TD, "font-mono text-xs")}>{j.erpRef ?? "-"}</td>
              <td className={TD}>{j.status === "posted" ? <StatusChip status="approved">Posted{j.postedBy && ` · ${name(j.postedBy)}`}</StatusChip> : <StatusChip status="pending">{j.status}</StatusChip>}</td>
              <td className={TD}><span className="flex gap-1.5">
                <Button size="sm" onClick={() => void openUrl(exportBatch(j.code)).catch((e) => toast(errText(e)))}>Export <Download aria-hidden className="size-3" /></Button>
                {j.period !== current && <Button size="sm" onClick={() => { onOpen(j.period); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Open month</Button>}
              </span></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </Cell>
  );
}
