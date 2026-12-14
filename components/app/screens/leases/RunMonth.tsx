"use client";
import { useRef, useState } from "react";
import { CheckCircle2, Lock, Play, ShieldCheck, Upload } from "lucide-react";
import { Button } from "@/components/app/atoms/Button";
import { Field, Textarea } from "@/components/app/atoms/Field";
import { toast } from "@/components/app/molecules/Toast";
import { STEP_LABEL, type CloseView } from "@/lib/app/adapters/leases";
import { errText, generated, useBatches, useCloseAction, useLeasesSetup, useRunClose, useUploadPayments, type RunResult } from "@/lib/hooks/leases";
import { Cell, SectionTitle } from "./parts";

const AUTO = new Set(["cutoff", "rates", "events", "matching", "reconcile"]);
const FIX: Record<string, { href: string; label: string }> = { rates: { href: "/leases/setup", label: "Open settings" }, reconcile: { href: "/leases/setup", label: "Open settings" }, start: { href: "/leases/close", label: "Open that month" } };

/**
 * Month-end on one panel: "Run month-end" does every step whose checks pass (and produces the journals), then this
 * shows only what needs a person: a warning to accept, payments to settle, approval by a second person, posting with
 * the ERP reference, or locking the month.
 */
export function RunMonth({ c, onPost, onLock, onGenerating }: { c: CloseView; onPost: () => void; onLock: () => void; onGenerating: (on: boolean) => void }) {
  const run = useRunClose(c.period);
  const act = useCloseAction(c.period);
  const upload = useUploadPayments(c.period);
  const setup = useLeasesSetup().data;
  const batches = useBatches().data ?? [];
  const [busy, setBusy] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const file = useRef<HTMLInputElement>(null);

  const cur = c.steps.find((s) => s.status === "todo");
  const sid = cur?.id;
  const is = (sid && c.issues[sid]) || { errors: [], warnings: [] };
  const batch = batches.find((b) => b.code === c.batchCode);
  // a lease changed after the journals were produced while a later step is open (say, payments): running again regenerates
  // them first, but the step that needs you has no run button of its own, so say so and offer it here
  const staleWhy = c.issues.generate?.errors[0];
  const stale = c.started && !c.locked && sid !== "generate" && !!staleWhy;
  const canApprove = (setup?.role === "administrator" || setup?.role === "reviewer") && !!batch && batch.createdBy !== setup?.meId;

  const say = (r: RunResult) => {
    const did = r.completed.map((s) => STEP_LABEL[s] ?? s).join(", ");
    const next: Record<string, string> = {
      generating: "producing the journals", warning: "a warning needs you", blocked: "something needs fixing", payments: "payments to settle",
      approval: "waiting for approval", post: "ready to post", lock: "ready to lock", locked: "the month is locked",
    };
    toast(`${did ? `Done: ${did}. ` : ""}Next: ${next[r.state]}.`);
  };
  /** Run until a person is needed; journals are produced in the background, so wait for them and carry on once. */
  const go = async () => {
    setBusy("run");
    try {
      let r = await run.mutateAsync();
      for (let i = 0; i < 2 && r.state === "generating"; i++) {
        toast(r.completed.length ? `Done: ${r.completed.map((s) => STEP_LABEL[s] ?? s).join(", ")}. Producing the journals…` : "Producing the journals…");
        onGenerating(true);
        const e = await generated(c.period).finally(() => onGenerating(false));
        if (!e) { toast("Still producing the journals. The page updates when they're ready."); return; }
        r = await run.mutateAsync();
      }
      say(r);
    } catch (e) { toast(errText(e)); }
    finally { setBusy(null); }
  };
  const step = async (path: string, body: unknown, ok: string) => {
    setBusy(path);
    try { await act.mutateAsync({ path, body }); toast(ok); setReason(""); await go(); }
    catch (e) { toast(errText(e)); }
    finally { setBusy(null); }
  };
  const onFile = async (f: File | undefined) => {
    if (!f) return;
    setBusy("upload");
    try {
      const r = await upload.mutateAsync(await f.text());
      toast(`${r.matched} payment${r.matched === 1 ? "" : "s"} matched${r.unmatched ? `, ${r.unmatched} to settle` : ""}`);
      await go();
    } catch (e) { toast(errText(e)); }
    finally { setBusy(null); if (file.current) file.current.value = ""; }
  };

  const runButton = (label = c.started ? "Continue month-end" : "Run month-end") => (
    <Button variant="primary" loading={busy === "run"} onClick={() => void go()}><Play aria-hidden className="size-3.5" />{label}</Button>
  );

  let body: React.ReactNode;
  if (c.locked) {
    body = <p className="flex items-center gap-2 text-ok"><CheckCircle2 aria-hidden className="size-4" />{c.long} is locked. Later changes post as catch-ups next month.</p>;
  } else if (!c.started) {
    body = <><p>Komputy checks the leases, rates and changes dated in {c.long}, produces the journals and matches your payments. It stops only when something needs you.</p><div className="mt-3">{runButton()}</div></>;
  } else if (!sid || (sid === "post" && c.batchStatus === "posted")) { // the post step is done at lock: once posted, locking is what is left
    body = <><p>Every step is done and the journals are posted. Lock {c.long} so later changes post as catch-ups.</p><Button variant="primary" className="mt-3" onClick={onLock}><Lock aria-hidden className="size-3.5" />Lock {c.long}</Button></>;
  } else if (sid === "matching" && is.errors.length) {
    body = (
      <>
        <p><b>{c.unresolved} payment{c.unresolved === 1 ? "" : "s"} to settle.</b> Say what was paid: confirm the scheduled payments, upload your bank or AP payments, or settle each one in the list below.</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button variant="primary" loading={busy === "payments/confirm-scheduled"} onClick={() => void step("payments/confirm-scheduled", { note: "" }, "Scheduled payments confirmed as paid")}>Confirm all as paid as scheduled</Button>
          <Button loading={busy === "upload"} onClick={() => file.current?.click()}><Upload aria-hidden className="size-3.5" />Upload payments (CSV)</Button>
          <input ref={file} type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => void onFile(e.target.files?.[0])} />
        </div>
        <p className="mt-2 text-xs text-subtle">The file needs columns date (YYYY-MM-DD), vendor, amount and reference. A currency column is optional: rent for a lease in another currency matches in that currency, or in yours within 2% of the month’s average rate.</p>
      </>
    );
  } else if (AUTO.has(sid) && is.errors.length) {
    const fix = FIX[sid];
    body = (
      <>
        <p><b>{STEP_LABEL[sid] ?? sid}</b> needs fixing before month-end can continue:</p>
        <ul className="mt-1 list-disc pl-5 text-bad">{is.errors.map((e) => <li key={e}>{e}</li>)}</ul>
        <div className="mt-3 flex gap-2">{fix && <Button href={fix.href}>{fix.label}</Button>}{runButton("Check again")}</div>
      </>
    );
  } else if (AUTO.has(sid) && is.warnings.length) {
    body = (
      <form onSubmit={(e) => { e.preventDefault(); void step(`steps/${sid}/complete`, { note: reason.trim(), acceptWarning: true }, `${STEP_LABEL[sid] ?? sid} accepted`); }}>
        <p><b>{STEP_LABEL[sid] ?? sid}</b>: check this before continuing.</p>
        <ul className="mt-1 list-disc pl-5 text-ochre">{is.warnings.map((w) => <li key={w}>{w}</li>)}</ul>
        <Field label="Why it is fine to continue" className="mt-3"><Textarea rows={2} maxLength={2000} value={reason} onChange={(e) => setReason(e.target.value)} /></Field>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button type="submit" variant="primary" loading={busy === `steps/${sid}/complete`} disabledReason={reason.trim() ? undefined : "Give a reason"}>Accept and continue</Button>
          <Button href="/leases">Review the leases first</Button>
        </div>
      </form>
    );
  } else if (sid === "approve") {
    body = canApprove ? (
      <><p>The journals passed every check. Approve them so they can be posted.</p>
        <Button variant="primary" className="mt-3" loading={busy === "steps/approve/complete"} onClick={() => void step("steps/approve/complete", { note: "" }, "Journals approved")}><ShieldCheck aria-hidden className="size-3.5" />Approve journals</Button></>
    ) : <p>The journals passed every check and are waiting for a reviewer to approve them. Whoever produced the journals can&apos;t approve them; Komputy has told the reviewers.</p>;
  } else if (sid === "post") {
    body = <><p>Post the journals in your ledger, then record the ERP reference here.</p><Button variant="primary" className="mt-3" onClick={onPost}><ShieldCheck aria-hidden className="size-3.5" />Post {c.batchCode}</Button></>;
  } else {
    body = <><p>Next: {STEP_LABEL[sid] ?? sid}. Komputy can do this for you.</p><div className="mt-3">{runButton()}</div></>;
  }

  return (
    <Cell className="mt-4">
      <SectionTitle right={c.started && !c.locked && <span className="font-mono text-xs tabular-nums">{c.done} / {c.total}</span>}>{c.locked ? "Month-end done" : "What needs you"}</SectionTitle>
      {stale && (
        <div className="mb-3 border border-line bg-wash/40 px-3 py-2 font-ui text-sm text-body">
          <p><b>The journals are out of date.</b> {staleWhy}</p>
          <div className="mt-2">{runButton("Regenerate journals")}</div>
        </div>
      )}
      <div className="font-ui text-sm text-body">{body}</div>
    </Cell>
  );
}
