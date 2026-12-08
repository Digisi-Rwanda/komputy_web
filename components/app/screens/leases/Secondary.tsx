"use client";
// Smaller lease screens the nav links to: imports, intake, inbox, journals, reports, setup.
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Download, FileSpreadsheet, FileText, Inbox as InboxIcon, Mail, ShieldCheck } from "lucide-react";
import { Button } from "@/components/app/atoms/Button";
import { DateField, Field, Input, Select, Switch, Textarea } from "@/components/app/atoms/Field";
import { ProgressBar } from "@/components/app/atoms/Misc";
import { StatusChip, type Status } from "@/components/app/atoms/StatusChip";
import { Banner, EmptyState, ListRow } from "@/components/app/molecules/Cards";
import { Tabs } from "@/components/app/molecules/Controls";
import { Modal } from "@/components/app/molecules/Overlays";
import { Dropzone, FileRow } from "@/components/app/molecules/Upload";
import { toast } from "@/components/app/molecules/Toast";
import { cn } from "@/lib/cn";
import { useStepUp } from "@/lib/auth/step-up";
import { INTAKE_MODELS, dateLabel, fileSize, intakeModelName, num, pct, pctToRatio, type InboxItem, type SetupVersion } from "@/lib/app/adapters/leases";
import {
  errText, exportBatch, importErrors, importTemplate, intakeTemplate, memberNameOf, openUrl, reportUrl, useApproveItem, useBatch, useBatches, useImport, useImportAction, useImportFields, useImports,
  useInbox, useIntakeAction, useIntakeBatch, useIntakeHistory, useIntakeSettings, useItemDraft, useLeaseDecision, useLeasesSetup, useOpenPeriod, usePeriods, usePostBatch, useReportKinds,
  useReports, useRequestReport, useSaveEntity, useSaveIntakeSettings, useSetMapping, useSetupDecision, useSubmitImport, useSubmitSetup, useUploadImport, useUploadIntake, reviewersOf,
} from "@/lib/hooks/leases";
import { Cell, Failed, LeasesHeader, LeasesTabs, Loading, NUM, TD, TH, fmt, when } from "./parts";
import { JournalTable } from "./Close";

const Page = ({ children }: { children: React.ReactNode }) => <div className="mx-auto grid max-w-[1100px] gap-4">{children}</div>;
const chip = (s: string): Status => (["committed", "done", "posted", "approved", "created", "validated", "ready"].includes(s) ? "approved" : ["failed", "error", "cancelled", "rejected", "needs_fixing"].includes(s) ? "terminated" : ["draft"].includes(s) ? "draft" : "pending");

/* ---------- imports ---------- */
export function LeaseImports() {
  const list = useImports();
  const [code, setCode] = useState<string | null>(null);
  const [up, setUp] = useState<{ name: string; progress: number } | null>(null);
  const upload = useUploadImport();
  const onFiles = (fs: File[]) => {
    const f = fs[0];
    if (!f) return;
    if (f.size > 20 * 1048576) return toast("Imports can be up to 20 MB");
    setUp({ name: f.name, progress: 0 });
    upload.mutate({ file: f, onProgress: (x) => setUp({ name: f.name, progress: x * 100 }) }, { onSuccess: (c) => { setCode(c); toast(`${f.name} uploaded`); }, onError: (e) => toast(errText(e)), onSettled: () => setUp(null) });
  };
  return (
    <Page>
      <LeasesHeader title="Imports" sub={<>Bring leases in from Excel. Each import is checked, then committed as drafts. Contracts in PDF or Word? <Link href="/leases/intake" className="text-blue underline">Use Intake</Link></>} actions={<Button onClick={() => void openUrl(importTemplate()).catch((e) => toast(errText(e)))}>Template <Download aria-hidden className="size-3.5" /></Button>} />
      {up ? <FileRow name={up.name} state="uploading" progress={up.progress} /> : <Dropzone onFiles={onFiles} multiple={false} hint=".xlsx or .csv, one lease per row · up to 20 MB" />}
      {code && <ImportDetail code={code} onClose={() => setCode(null)} />}
      <Cell title="Recent imports">
        {list.isLoading ? <p className="font-ui text-sm text-body">Loading…</p> : list.data?.length ? list.data.map((i) => (
          <ListRow key={i.id} lead={<FileSpreadsheet aria-hidden strokeWidth={1.5} className="size-4 text-blue" />} title={<span className="truncate">{i.id} · {i.fileName}</span>} sub={`${i.rowCount} rows · ${i.errors} errors · ${i.warnings} warnings · ${i.createdByName} · ${when(i.createdAt)}`}
            action={<span className="flex items-center gap-2"><StatusChip status={chip(i.status)}>{i.status.replace(/_/g, " ")}</StatusChip><Button size="sm" onClick={() => setCode(i.id)}>Open</Button></span>} />
        )) : <EmptyState icon={FileSpreadsheet} title="No imports yet" className="border-0">Download the template, fill one lease per row, then drop it above.</EmptyState>}
      </Cell>
    </Page>
  );
}

function ImportDetail({ code, onClose }: { code: string; onClose: () => void }) {
  const q = useImport(code);
  const fields = useImportFields().data ?? [];
  const setMap = useSetMapping(code), action = useImportAction(code), submit = useSubmitImport(code);
  const approvers = reviewersOf(useLeasesSetup().data);
  const [map, setMapState] = useState<Record<string, string> | null>(null);
  const [approver, setApprover] = useState("");
  if (q.isLoading) return <Cell title={code}><p className="font-ui text-sm text-body">Loading…</p></Cell>;
  if (!q.data) return <Failed error={q.error} />;
  const b = q.data, m = map ?? b.mapping;
  const busy = ["uploading", "parsing", "validating", "committing"].includes(b.status);
  const run = (a: "accept-warnings" | "commit" | "retry" | "cancel", ok: string) => action.mutate(a, { onSuccess: () => toast(ok), onError: (e) => toast(errText(e)) });
  const issues = (b.rows ?? []).filter((r) => r.issues.length);
  const approverId = approver || approvers[0]?.id || "";
  return (
    <Cell title={`${b.id} · ${b.fileName}`} right={<span className="flex items-center gap-2"><StatusChip status={chip(b.status)}>{b.status.replace(/_/g, " ")}</StatusChip><Button size="sm" variant="ghost" onClick={onClose}>Close</Button></span>}>
      {busy && <div aria-live="polite" className="mb-3 flex items-center gap-3"><ProgressBar value={b.progress} label="Import progress" className="flex-1" /><span className="font-mono text-xs tabular-nums">{Math.round(b.progress)}%</span></div>}
      {b.status === "mapping" && (
        <div className="grid gap-3">
          <p className="font-ui text-sm text-body">Match each column to a lease field. Required fields are marked.</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {fields.map((f) => (
              <Field key={f.key} label={`${f.label}${f.required ? " *" : ""}`}>
                <Select value={m[f.key] ?? ""} onChange={(e) => setMapState({ ...m, [f.key]: e.target.value })}><option value="">Not in file</option>{b.headers.map((h) => <option key={h} value={h}>{h}</option>)}</Select>
              </Field>
            ))}
          </div>
          <Button variant="primary" className="self-start" loading={setMap.isPending} disabledReason={fields.some((f) => f.required && !m[f.key]) ? "Map every required field" : undefined}
            onClick={() => setMap.mutate(Object.fromEntries(Object.entries(m).filter(([, v]) => v)), { onSuccess: () => toast("Mapping saved · validating"), onError: (e) => toast(errText(e)) })}>Save mapping and validate</Button>
        </div>
      )}
      {["validated", "needs_fixing", "committed"].includes(b.status) && (
        <p className="font-ui text-sm text-body">{b.rowCount} rows · <b className={cn(b.errors && "text-bad")}>{b.errors} errors</b> · {b.warnings} warnings{b.warningsAccepted && " (accepted)"}{b.committedAt && ` · committed ${when(b.committedAt)}`}</p>
      )}
      {issues.length > 0 && (
        <ul className="mt-3 max-h-64 divide-y divide-line overflow-y-auto border-y border-line font-ui text-sm">
          {issues.slice(0, 100).map((r) => <li key={r.row} className="py-1.5"><span className="font-mono text-xs">Row {r.row}{r.name && ` · ${r.name}`}</span>{r.issues.map((x, k) => <p key={k} className={cn("text-xs", x.severity === "error" ? "text-bad" : "text-s2-ink")}>{x.column && `${x.column}: `}{x.message}</p>)}</li>)}
        </ul>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {(b.errors > 0 || b.warnings > 0) && <Button onClick={() => void openUrl(importErrors(code)).catch((e) => toast(errText(e)))}>Download errors <Download aria-hidden className="size-3.5" /></Button>}
        {b.status === "validated" && b.warnings > 0 && !b.warningsAccepted && <Button onClick={() => run("accept-warnings", "Warnings accepted")}>Accept warnings</Button>}
        {b.status === "validated" && <Button variant="primary" loading={action.isPending} disabledReason={b.errors ? "Fix the errors first" : b.warnings && !b.warningsAccepted ? "Accept the warnings first" : undefined} onClick={() => run("commit", "Committing as drafts…")}>Commit {b.rowCount} as drafts</Button>}
        {b.status === "needs_fixing" && <Button onClick={() => setMapState(b.mapping)}>Fix the file and upload again</Button>}
        {b.status === "committed" && (b.rows ?? []).some((r) => r.outcome === "failed") && <Button onClick={() => run("retry", "Retrying failed rows")}>Retry failed rows</Button>}
        {b.status === "committed" && (
          <span className="flex items-center gap-2">
            <Select aria-label="Approver" value={approverId} onChange={(e) => setApprover(e.target.value)} className="h-9 w-48">{approvers.length ? approvers.map((p) => <option key={p.id} value={p.id}>{p.name}</option>) : <option value="">No reviewer</option>}</Select>
            <Button variant="primary" loading={submit.isPending} disabledReason={approverId ? undefined : "No reviewer available"} onClick={() => submit.mutate(approverId, { onSuccess: (r) => toast(`${r.submitted} drafts sent for approval`), onError: (e) => toast(errText(e)) })}>Submit drafts</Button>
            <Button href="/leases/register?view=drafts">View drafts</Button>
          </span>
        )}
        {!["committed", "cancelled", "committing"].includes(b.status) && <Button variant="danger" onClick={() => run("cancel", "Import cancelled")}>Cancel import</Button>}
      </div>
    </Cell>
  );
}

/* ---------- intake ---------- */
export function LeaseIntake() {
  const settings = useIntakeSettings();
  const list = useIntakeHistory();
  const upload = useUploadIntake();
  const [code, setCode] = useState<string | null>(null);
  const [up, setUp] = useState<number | null>(null);
  const ai = settings.data?.configured && settings.data.aiEnabled;
  const start = (kind: "sheet" | "documents") => (files: File[]) => {
    if (files.some((f) => f.size > 25 * 1048576)) return toast("Each file can be up to 25 MB");
    setUp(0);
    upload.mutate({ kind, files, onProgress: (i, f) => setUp(((i + f) / files.length) * 100) }, { onSuccess: (c) => { setCode(c); toast(`${files.length} file${files.length === 1 ? "" : "s"} uploaded`); }, onError: (e) => toast(errText(e)), onSettled: () => setUp(null) });
  };
  return (
    <Page>
      <LeasesHeader title="Intake" sub="Turn contracts and spreadsheets into lease drafts. Every field is checked before a draft is created." actions={<Button onClick={() => void openUrl(intakeTemplate()).catch((e) => toast(errText(e)))}>Template <Download aria-hidden className="size-3.5" /></Button>} />
      {settings.data && !ai && (
        <Banner tone="info"><b>AI contract reading is off.</b> {settings.data.configured ? <>An administrator can switch it on in <Link href="/leases/setup" className="text-blue underline">Leases → Setup</Link>.</> : "The server has no AI key yet (CF_AI_TOKEN, or ANTHROPIC_API_KEY for Claude), so contracts can’t be read automatically."} Spreadsheet intake still works.</Banner>
      )}
      {up != null ? <ProgressBar value={up} label="Uploading" /> : (
        <div className="grid gap-3 sm:grid-cols-2">
          <Dropzone onFiles={start("sheet")} multiple={false} accept=".xlsx,.csv" label="Lease spreadsheet" hint="One sheet of leases, any layout" />
          {ai ? <Dropzone onFiles={start("documents")} accept=".pdf,.docx,.doc,.odt,.rtf,.png,.jpg,.jpeg,.webp" label="Signed contracts" hint="PDF, Word or scans · up to 25 MB each" />
            : <div className="grid place-items-center border border-dashed border-line px-6 py-7 text-center font-ui text-sm text-subtle">Contract upload needs AI extraction</div>}
        </div>
      )}
      {code && <IntakeDetail code={code} onClose={() => setCode(null)} />}
      <Cell title={`Batches · ${list.data?.length ?? 0}`}>
        {list.data?.length ? list.data.map((b) => (
          <ListRow key={b.code} lead={<FileText aria-hidden strokeWidth={1.5} className="size-4 text-blue" />} title={<span className="truncate">{b.code} · {b.fileNames.join(", ") || b.kind}</span>}
            sub={`${b.total} item${b.total === 1 ? "" : "s"} · ${b.counts.ready} ready · ${b.counts.needs_review} to review · ${b.counts.created} created · ${when(b.createdAt)}`}
            action={<span className="flex items-center gap-2"><StatusChip status={chip(b.status)}>{b.status}</StatusChip><Button size="sm" onClick={() => setCode(b.code)}>Open</Button></span>} />
        )) : <EmptyState icon={InboxIcon} title="No intake batches" className="border-0">Drop a spreadsheet or contracts above to start.</EmptyState>}
      </Cell>
    </Page>
  );
}

function IntakeDetail({ code, onClose }: { code: string; onClose: () => void }) {
  const router = useRouter();
  const q = useIntakeBatch(code);
  const approve = useApproveItem(code), draft = useItemDraft(code), action = useIntakeAction(code);
  if (!q.data) return q.isLoading ? <Cell title={code}><p className="font-ui text-sm text-body">Loading…</p></Cell> : <Failed error={q.error} />;
  const b = q.data;
  const run = (a: "approve-ready" | "commit" | "cancel", ok: string) => action.mutate(a, { onSuccess: () => toast(ok), onError: (e) => toast(errText(e)) });
  const busy = ["uploading", "processing", "committing"].includes(b.status);
  return (
    <Cell title={`${b.code} · ${b.kind === "sheet" ? "spreadsheet" : "contracts"}`} right={<span className="flex items-center gap-2"><StatusChip status={chip(b.status)}>{b.status}</StatusChip><Button size="sm" variant="ghost" onClick={onClose}>Close</Button></span>}>
      {busy && <div aria-live="polite" className="mb-3 flex items-center gap-3"><ProgressBar value={b.total ? (b.progress / b.total) * 100 : 0} label="Intake progress" className="flex-1" /><span className="font-mono text-xs tabular-nums">{b.progress} / {b.total}</span></div>}
      {b.mapping && b.status === "review" && b.kind === "sheet" && <p className="mb-3 font-ui text-sm text-body">Sheets: {b.mapping.map((s) => `${s.sheet} (${s.role})`).join(", ")}</p>}
      {b.items?.length ? (
        <div className="-mx-5 overflow-x-auto">
          <table className="w-full min-w-[640px] font-ui text-sm">
            <thead><tr><th className={TH}>Item</th><th className={TH}>Source</th><th className={TH}>Status</th><th className={TH}>Issues</th><th className={TH}><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {b.items.map((it) => (
                <tr key={it.id}>
                  <td className={cn(TD, "max-w-56 truncate")} title={it.name}><span className="font-mono text-xs">{it.ref}</span> {it.name}</td>
                  <td className={cn(TD, "max-w-40 truncate text-body")}>{it.fileName ?? "-"}{b.kind === "documents" && <span className="block text-xs text-subtle">{it.model ? `Read by ${intakeModelName(it.model)} · $${(it.cost ?? 0).toFixed(2)}` : "Read without AI"}</span>}</td>
                  <td className={TD}><StatusChip status={chip(it.status)}>{it.status.replace(/_/g, " ")}</StatusChip></td>
                  <td className={cn(TD, "max-w-64 truncate text-xs")} title={it.issues.map((x) => x.message).join("\n")}>{it.message ?? (it.issues.length ? `${it.issues.length}: ${it.issues[0].message}` : "-")}</td>
                  <td className={TD}><span className="flex gap-1.5">
                    {(it.status === "ready" || it.status === "needs_review") && <Button size="sm" onClick={() => approve.mutate(it.id, { onSuccess: () => toast(`${it.ref} approved`), onError: (e) => toast(errText(e)) })}>Approve</Button>}
                    {it.leaseId ? <Button size="sm" href={`/leases/new?id=${it.leaseId}`}>Open draft</Button>
                      : it.status !== "extracting" && it.status !== "error" && <Button size="sm" onClick={() => draft.mutate(it.id, { onSuccess: (r) => router.push(`/leases/new?id=${r.leaseId}`), onError: (e) => toast(errText(e)) })}>Edit as draft</Button>}
                  </span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : !busy && <p className="font-ui text-sm text-body">No items in this batch.</p>}
      {b.status === "review" && (
        <div className="mt-4 flex flex-wrap gap-2">
          <Button disabledReason={b.counts.ready ? undefined : "No items are ready"} onClick={() => run("approve-ready", `${b.counts.ready} approved`)}>Approve all ready</Button>
          <Button variant="primary" loading={action.isPending} disabledReason={b.counts.approved ? undefined : "Approve at least one item"} onClick={() => run("commit", "Creating drafts…")}>Create {b.counts.approved} draft{b.counts.approved === 1 ? "" : "s"}</Button>
          <Button variant="danger" onClick={() => run("cancel", "Batch cancelled")}>Cancel batch</Button>
        </div>
      )}
      {b.status === "done" && <Button href="/leases/register?view=drafts" className="mt-4">View drafts</Button>}
    </Cell>
  );
}

/* ---------- inbox ---------- */
type Box = "waiting" | "submitted" | "done";
const itemHref = (m: InboxItem) => (m.leaseId ? `/leases/${m.leaseId}` : m.type === "setup" ? "/leases/setup" : m.type === "journal" ? "/leases/journals" : "/leases/inbox");
export function LeaseInbox() {
  const q = useInbox();
  const [box, setBox] = useState<Box>("waiting");
  const decide = useLeaseDecision(), setupDecide = useSetupDecision();
  const [ret, setRet] = useState<InboxItem | null>(null);
  const [text, setText] = useState("");
  if (q.isLoading) return <Loading />;
  if (!q.data) return <Failed error={q.error} retry={() => q.refetch()} />;
  const items = q.data[box];
  const approve = (m: InboxItem, ok: boolean, comment = "") => {
    const done = { onSuccess: () => toast(`${m.lease ?? m.title} ${ok ? "approved" : "returned"}`), onError: (e: unknown) => toast(errText(e)) };
    if (m.type === "setup" && m.setupKind && m.version != null) setupDecide.mutate({ kind: m.setupKind, version: m.version, approve: ok, comment }, done);
    else if (m.leaseId && m.rev != null) decide.mutate({ id: m.leaseId, rev: m.rev, approve: ok, text: comment }, done);
  };
  return (
    <Page>
      <LeasesHeader title="Inbox" sub="Approvals waiting for you, and what you’ve sent." />
      <Tabs label="Inbox" value={box} onChange={setBox} items={[{ value: "waiting", label: "Waiting for you", count: q.data.waiting.length }, { value: "submitted", label: "Submitted", count: q.data.submitted.length }, { value: "done", label: "Done", count: q.data.done.length }]} />
      <Cell title={`${items.length} item${items.length === 1 ? "" : "s"}`}>
        {items.length ? items.map((m) => (
          <ListRow key={m.id} unread={box === "waiting"} lead={<Mail aria-hidden strokeWidth={1.5} className="size-4 text-blue" />} title={<span className="truncate">{m.title}</span>} sub={`${m.meta}${m.at ? ` · ${when(m.at)}` : ""}${m.returnComment ? ` · “${m.returnComment}”` : ""}`}
            action={<span className="flex items-center gap-2">
              {box === "waiting" && m.type !== "journal" ? <>
                <Button size="sm" variant="primary" onClick={() => approve(m, true)}>Approve</Button>
                <Button size="sm" onClick={() => setRet(m)}>Return</Button>
              </> : <StatusChip status={chip(m.status)}>{m.status.replace(/_/g, " ")}</StatusChip>}
              <Button size="sm" href={itemHref(m)}>Open</Button>
            </span>} />
        )) : <EmptyState icon={InboxIcon} title="Nothing here" className="border-0">{box === "waiting" ? "No approvals waiting for you." : "Nothing yet."}</EmptyState>}
      </Cell>
      <Modal open={!!ret} onOpenChange={(o) => !o && setRet(null)} title={`Return ${ret?.lease ?? ret?.title}`} description="Tell the preparer what to fix. It goes back to them as a draft.">
        <form className="mt-4 grid gap-3" onSubmit={(e) => { e.preventDefault(); if (ret) approve(ret, false, text.trim()); setRet(null); setText(""); }}>
          <Textarea autoFocus rows={3} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} aria-label="Comment" />
          <Button type="submit" variant="primary" disabled={text.trim().length < 3} className="justify-center">Return with comment</Button>
        </form>
      </Modal>
    </Page>
  );
}

/* ---------- journals ---------- */
export function LeaseJournals() {
  const list = useBatches();
  const [code, setCode] = useState<string | null>(null);
  const sel = code ?? list.data?.[0]?.code ?? null;
  const batch = useBatch(sel);
  const post = usePostBatch();
  const stepUp = useStepUp();
  const [postOpen, setPostOpen] = useState(false);
  const [erpRef, setErpRef] = useState("");
  const name = memberNameOf(useLeasesSetup().data);
  if (list.isLoading) return <Loading />;
  if (!list.data) return <Failed error={list.error} retry={() => list.refetch()} />;
  const cur = list.data.find((b) => b.code === sel);
  return (
    <Page>
      <LeasesHeader title="Journals" sub="One batch per closed period, summarised by account." />
      <LeasesTabs active="/leases/journals" />
      <Cell title="Batches">
        {list.data.length ? (
          <div className="-mx-5 overflow-x-auto"><table className="w-full min-w-[640px] font-ui text-sm">
            <thead><tr><th className={TH}>Batch</th><th className={TH}>Period</th><th className={cn(TH, "text-right")}>DR = CR</th><th className={TH}>ERP ref</th><th className={TH}>Status</th></tr></thead>
            <tbody>{list.data.map((j) => <tr key={j.id} className={cn(j.code === sel && "bg-wash")}>
              <td className={TD}><button type="button" onClick={() => setCode(j.code)} className="font-mono text-blue hover:underline">{j.code}</button></td><td className={TD}>{dateLabel(j.period)}</td><td className={cn(TD, NUM)}>{fmt(num(j.total))}</td><td className={cn(TD, "font-mono text-xs")}>{j.erpRef ?? "-"}</td>
              <td className={TD}>{j.status === "posted" ? <StatusChip status="approved">Posted {j.postedBy && `· ${name(j.postedBy)}`}</StatusChip> : j.status === "draft" ? <Link href="/leases/close" className="font-mono text-xs text-blue uppercase hover:underline">In close →</Link> : <StatusChip status="pending">{j.status}</StatusChip>}</td>
            </tr>)}</tbody>
          </table></div>
        ) : <EmptyState icon={FileSpreadsheet} title="No journals yet" className="border-0">Batches appear when a period’s close generates them.</EmptyState>}
      </Cell>
      {batch.data && cur && (
        <>
          <JournalTable j={batch.data} />
          <div className="flex flex-wrap justify-end gap-2">
            <Button onClick={() => void openUrl(exportBatch(cur.code)).catch((e) => toast(errText(e)))}>Export <Download aria-hidden className="size-3.5" /></Button>
            {cur.status !== "posted" && <Button variant="primary" disabledReason={["approved", "exported"].includes(cur.status) ? undefined : "Approve the batch in the close first"} onClick={() => setPostOpen(true)}><ShieldCheck aria-hidden className="size-4" />Post</Button>}
          </div>
        </>
      )}
      <Modal open={postOpen} onOpenChange={setPostOpen} title={`Post ${sel}`} description="Enter the document reference from your ERP. You’ll confirm it’s you next.">
        <form className="mt-4 grid gap-3" onSubmit={(e) => {
          e.preventDefault();
          const ref = erpRef.trim(), c = sel!;
          if (!ref) return;
          setPostOpen(false);
          stepUp((token) => post.mutateAsync({ code: c, erpRef: ref, token }).then(() => { toast(`${c} posted as ${ref}`); setErpRef(""); }).catch((er) => toast(errText(er))), `Post ${c} as ${ref}.`);
        }}>
          <Field label="ERP reference"><Input autoFocus maxLength={100} value={erpRef} onChange={(e) => setErpRef(e.target.value)} className="font-mono" /></Field>
          <Button type="submit" variant="primary" disabled={!erpRef.trim()} className="justify-center">Post journals</Button>
        </form>
      </Modal>
    </Page>
  );
}

/* ---------- reports ---------- */
export function LeaseReports() {
  const kinds = useReportKinds();
  const files = useReports();
  const periods = usePeriods().data ?? [];
  const closed = periods.filter((p) => p.status === "locked");
  const [period, setPeriod] = useState<string>();
  const p = period ?? closed.at(-1)?.key ?? periods.at(-1)?.key ?? "";
  const req = useRequestReport();
  if (kinds.isLoading) return <Loading />;
  if (!kinds.data) return <Failed error={kinds.error} retry={() => kinds.refetch()} />;
  return (
    <Page>
      <LeasesHeader title="Reports" sub="IFRS 16 disclosures, generated by the engine for the period you pick."
        actions={<Select aria-label="Period" value={p} onChange={(e) => setPeriod(e.target.value)} className="w-44">{periods.map((x) => <option key={x.key} value={x.key}>{dateLabel(x.key)}{x.status === "locked" ? " · locked" : ""}</option>)}</Select>} />
      <div className="grid gap-3 sm:grid-cols-2">
        {kinds.data.map((r) => (
          <Cell key={r.kind} title={r.label}>
            <p className="flex-1 font-ui text-sm text-body">{r.description}</p>
            <Button className="mt-4 self-start" loading={req.isPending && req.variables?.kind === r.kind} disabledReason={p ? undefined : "No period"}
              onClick={() => req.mutate({ kind: r.kind, period: p }, { onSuccess: (ok) => toast(ok ? `${r.label} downloaded` : `${r.label} is still generating. It will appear below.`), onError: (e) => toast(errText(e)) })}>Generate <Download aria-hidden className="size-3.5" /></Button>
          </Cell>
        ))}
      </div>
      <Cell title="Generated files">
        {files.data?.length ? files.data.map((f) => (
          <FileRow key={f.id} name={f.fileName} state="ready" meta={`${f.kind?.replace(/_/g, " ") ?? ""} · ${dateLabel(f.period)} · ${fileSize(f.size)} · ${when(f.createdAt)}`} onDownload={() => void openUrl(reportUrl(f.id)).catch((e) => toast(errText(e)))} />
        )) : <p className="font-ui text-sm text-body">No reports yet.</p>}
      </Cell>
    </Page>
  );
}

/* ---------- setup ---------- */
type Kind = "policies" | "curves" | "gl";
const META = new Set(["kind", "version", "effectiveFrom", "status", "reason", "createdBy", "createdAt", "approvedBy", "approvedAt", "comments", "decidedBy", "decidedAt"]);
const dataOf = (v: SetupVersion) => Object.fromEntries(Object.entries(v).filter(([k]) => !META.has(k)));
const latestOf = (vs: SetupVersion[]) => [...vs].sort((a, b) => b.version - a.version)[0] as SetupVersion | undefined;
const TITLE: Record<Kind, string> = { curves: "Incremental borrowing rate curve", policies: "Accounting policies", gl: "GL accounts" };

export function LeaseSetup() {
  const q = useLeasesSetup();
  const save = useSaveEntity(), open = useOpenPeriod();
  const [editing, setEditing] = useState<Kind | null>(null);
  const [ent, setEnt] = useState<{ name: string; bookName: string; currency: string } | null>(null);
  if (q.isLoading) return <Loading />;
  if (!q.data) return <Failed error={q.error} retry={() => q.refetch()} />;
  const s = q.data, name = memberNameOf(s);
  const e = ent ?? { name: s.entity?.name ?? "", bookName: s.book?.name ?? "IFRS 16 book", currency: s.entity?.currency ?? "USD" };
  const last = s.periods.at(-1)?.key;
  const nextKey = last ? (() => { const [y, m] = last.split("-").map(Number); return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`; })() : new Date().toISOString().slice(0, 7);
  return (
    <Page>
      <LeasesHeader title="Setup" sub={<>Entity, periods and the versioned policies, rates and GL accounts the engine uses. {s.steps.map((x) => `${x.label}: ${x.status}`).join(" · ")}</>} />
      <Cell title="Entity">
        <form className="grid gap-3 sm:grid-cols-[2fr_2fr_1fr_auto] sm:items-end" onSubmit={(ev) => { ev.preventDefault(); save.mutate({ ...e, country: s.entity?.country, fyStartMonth: s.entity?.fyStartMonth }, { onSuccess: () => { toast("Entity saved"); setEnt(null); }, onError: (er) => toast(errText(er)) }); }}>
          <Field label="Legal name"><Input value={e.name} maxLength={200} onChange={(x) => setEnt({ ...e, name: x.target.value })} /></Field>
          <Field label="Book"><Input value={e.bookName} maxLength={200} onChange={(x) => setEnt({ ...e, bookName: x.target.value })} /></Field>
          <Field label="Currency"><Input value={e.currency} maxLength={8} onChange={(x) => setEnt({ ...e, currency: x.target.value.toUpperCase() })} /></Field>
          <Button type="submit" loading={save.isPending} disabled={!ent}>Save</Button>
        </form>
      </Cell>
      <Cell title="Periods" right={<Button size="sm" loading={open.isPending} onClick={() => open.mutate(nextKey, { onSuccess: () => toast(`${dateLabel(nextKey)} opened`), onError: (er) => toast(errText(er)) })}>Open {dateLabel(nextKey)}</Button>}>
        <ul className="flex flex-wrap gap-2">{s.periods.map((p) => <li key={p.key} className="border border-line px-2 py-1 font-mono text-xs uppercase">{dateLabel(p.key)} · {p.status}</li>)}</ul>
      </Cell>
      {(["curves", "policies", "gl"] as Kind[]).map((k) => <SetupKindCell key={k} kind={k} versions={s[k]} name={name} canDecide={s.role === "administrator" || s.role === "reviewer"} meId={s.meId} onEdit={() => setEditing(k)} />)}
      <IntakeAiCell canEdit={s.role === "administrator" || s.role === "owner"} hasEntity={!!s.entity} />
      {editing && <SetupEditor key={editing} kind={editing} base={latestOf(s[editing])} onClose={() => setEditing(null)} />}
    </Page>
  );
}

/** AI contract reading for Intake: PUT is admin/owner only, others see it read-only. */
function IntakeAiCell({ canEdit, hasEntity }: { canEdit: boolean; hasEntity: boolean }) {
  const q = useIntakeSettings(), save = useSaveIntakeSettings();
  if (!q.data) return null;
  const v = q.data, off = !canEdit || !hasEntity || save.isPending;
  const put = (body: Parameters<typeof save.mutate>[0]) => save.mutate(body, { onSuccess: () => toast("AI contract reading saved"), onError: (e) => toast(errText(e)) });
  return (
    <Cell title="AI contract reading" sub={`This month: ${v.spend.contracts} contract${v.spend.contracts === 1 ? "" : "s"} · $${v.spend.cost.toFixed(2)}`} right={<Switch label="AI contract reading" checked={v.aiEnabled} disabled={off} onChange={(aiEnabled) => put({ aiEnabled })} />}>
      {!hasEntity && <Banner tone="info" className="mb-3">Save the lease entity above first (name, book and currency). Drafts read from contracts are created in its books.</Banner>}
      {!v.configured && <Banner tone="info" className="mb-3">The server needs CF_AI_TOKEN (or ANTHROPIC_API_KEY for Claude) before contracts can be read.</Banner>}
      <div className="grid gap-3 sm:grid-cols-2 sm:items-end">
        <Field label="Model"><Select value={v.model} disabled={off} onChange={(e) => put({ model: e.target.value as typeof v.model })}>
          {INTAKE_MODELS.map((m) => <option key={m.value} value={m.value} disabled={!v.providers[m.provider]}>{m.label}{v.providers[m.provider] ? "" : m.provider === "anthropic" ? " (needs ANTHROPIC_API_KEY)" : " (needs CF_AI_TOKEN)"}</option>)}
        </Select></Field>
        <label className="flex items-center gap-2 font-ui text-sm"><Switch label="Check hard contracts again with Claude" checked={v.fallback} disabled={off || !v.providers.anthropic} onChange={(fallback) => put({ fallback })} />Check hard contracts again with Claude{!v.providers.anthropic && <span className="text-subtle">(needs ANTHROPIC_API_KEY)</span>}</label>
      </div>
      {!canEdit && <p className="mt-3 font-ui text-xs text-subtle">Only administrators can change this.</p>}
    </Cell>
  );
}

function SetupKindCell({ kind, versions, name, canDecide, meId, onEdit }: { kind: Kind; versions: SetupVersion[]; name: (id?: string | null) => string; canDecide: boolean; meId: string; onEdit: () => void }) {
  const decide = useSetupDecision();
  const approved = [...versions].filter((v) => v.status === "approved").sort((a, b) => b.version - a.version)[0];
  const pending = versions.filter((v) => v.status === "in_review" || v.status === "pending");
  const d = approved ? dataOf(approved) : {};
  return (
    <Cell title={TITLE[kind]} sub={approved ? `v${approved.version} · effective ${dateLabel(approved.effectiveFrom)} · approved by ${name(approved.approvedBy)}` : "Not set up"} right={<Button size="sm" disabledReason={pending.length ? "A version is already in review" : undefined} onClick={onEdit}>New version</Button>}>
      {kind === "curves" && Array.isArray(d.points) && (
        <div className="-mx-5 overflow-x-auto"><table className="w-full min-w-[420px] font-ui text-sm">
          <thead><tr>{(d.points as { termYears: number }[]).map((p) => <th key={p.termYears} className={cn(TH, "text-right")}>{p.termYears} yr</th>)}</tr></thead>
          <tbody><tr>{(d.points as { rate: string; termYears: number }[]).map((p) => <td key={p.termYears} className={cn(TD, NUM)}>{pct(p.rate)?.toFixed(2)}%</td>)}</tr></tbody>
        </table></div>
      )}
      {kind === "gl" && typeof d.accounts === "object" && <ul className="grid gap-1 font-mono text-sm sm:grid-cols-2">{Object.entries(d.accounts as Record<string, string>).map(([k, v]) => <li key={k}>{v} · <span className="text-body">{k.replace(/_/g, " ")}</span></li>)}</ul>}
      {kind === "policies" && <dl className="grid gap-1 font-ui text-sm sm:grid-cols-2">{Object.entries(d).map(([k, v]) => <div key={k} className="flex gap-2"><dt className="text-body">{k.replace(/([A-Z])/g, " $1").toLowerCase()}</dt><dd className="font-mono">{Array.isArray(v) ? v.join(", ") || "-" : String(v)}</dd></div>)}</dl>}
      {pending.map((v) => (
        <Banner key={v.version} tone="warning" className="mt-3" action={canDecide && v.createdBy !== meId ? <span className="flex gap-2">
          <Button size="sm" variant="primary" onClick={() => decide.mutate({ kind, version: v.version, approve: true }, { onSuccess: () => toast(`v${v.version} approved`), onError: (e) => toast(errText(e)) })}>Approve</Button>
          <Button size="sm" onClick={() => decide.mutate({ kind, version: v.version, approve: false, comment: "Returned from setup" }, { onSuccess: () => toast(`v${v.version} rejected`), onError: (e) => toast(errText(e)) })}>Reject</Button>
        </span> : undefined}>
          <b>v{v.version} in review</b> · effective {dateLabel(v.effectiveFrom)} · {v.reason} · by {name(v.createdBy)}{v.createdBy === meId && " (you; someone else approves)"}
        </Banner>
      ))}
    </Cell>
  );
}

/** New version of a setup kind: curves edit rates (%), gl edits account codes, policies edit scalar values. Lists are kept as they are. */
function SetupEditor({ kind, base, onClose }: { kind: Kind; base?: SetupVersion; onClose: () => void }) {
  const submit = useSubmitSetup();
  const d = base ? dataOf(base) : {};
  const [points, setPoints] = useState(() => ((d.points as { rate: string; currency: string; termYears: number }[] | undefined) ?? []).map((p) => ({ ...p, pctText: String(pct(p.rate) ?? "") })));
  const [accounts, setAccounts] = useState(() => ({ ...((d.accounts as Record<string, string> | undefined) ?? {}) }));
  const [scalars, setScalars] = useState(() => Object.fromEntries(Object.entries(d).filter(([, v]) => typeof v === "string" || typeof v === "number" || typeof v === "boolean").map(([k, v]) => [k, String(v)])));
  const [eff, setEff] = useState(new Date().toISOString().slice(0, 10));
  const [reason, setReason] = useState("");
  const data =
    kind === "curves" ? { ...d, points: points.map(({ pctText, ...p }) => ({ ...p, rate: pctToRatio(pctText) })) }
    : kind === "gl" ? { ...d, accounts }
    : { ...d, ...Object.fromEntries(Object.entries(scalars).map(([k, v]) => [k, typeof d[k] === "boolean" ? v === "true" : typeof d[k] === "number" ? Number(v) : v])) };
  return (
    <Modal open onOpenChange={(o) => !o && onClose()} title={`New version · ${TITLE[kind]}`} description="It takes effect once someone else approves it." width={560}>
      <form className="mt-4 grid max-h-[70vh] gap-3 overflow-y-auto" onSubmit={(e) => { e.preventDefault(); submit.mutate({ kind, data, effectiveFrom: eff, reason: reason.trim() }, { onSuccess: (r) => { toast(`v${r.version} sent for approval`); onClose(); }, onError: (er) => toast(errText(er)) }); }}>
        {kind === "curves" && <div className="grid grid-cols-3 gap-2">{points.map((p, i) => <Field key={p.termYears} label={`${p.termYears} yr (%)`}><Input inputMode="decimal" value={p.pctText} onChange={(e) => setPoints(points.map((x, j) => (j === i ? { ...x, pctText: e.target.value } : x)))} /></Field>)}</div>}
        {kind === "gl" && <div className="grid gap-2 sm:grid-cols-2">{Object.entries(accounts).map(([k, v]) => <Field key={k} label={k.replace(/_/g, " ")}><Input value={v} onChange={(e) => setAccounts({ ...accounts, [k]: e.target.value })} className="font-mono" /></Field>)}</div>}
        {kind === "policies" && <div className="grid gap-2 sm:grid-cols-2">{Object.entries(scalars).map(([k, v]) => <Field key={k} label={k.replace(/([A-Z])/g, " $1").toLowerCase()}><Input value={v} onChange={(e) => setScalars({ ...scalars, [k]: e.target.value })} /></Field>)}</div>}
        {!base && <p className="flex items-center gap-2 font-ui text-sm text-body"><AlertCircle aria-hidden className="size-4" />No earlier version to start from.</p>}
        <Field label="Effective from"><DateField value={eff} onValueChange={setEff} /></Field>
        <Field label="Reason *"><Textarea rows={2} maxLength={2000} value={reason} onChange={(e) => setReason(e.target.value)} /></Field>
        <Button type="submit" variant="primary" loading={submit.isPending} disabled={!reason.trim() || !base} className="justify-center">Submit for approval</Button>
      </form>
    </Modal>
  );
}
