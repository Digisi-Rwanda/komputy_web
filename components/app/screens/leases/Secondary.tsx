"use client";
// Lease screens beside the register and close: Add leases, approvals, reports, settings.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Download, FileSpreadsheet, FileText, Inbox as InboxIcon, Mail, PenLine } from "lucide-react";
import { Button } from "@/components/app/atoms/Button";
import { DateField, Field, Input, Select, Textarea } from "@/components/app/atoms/Field";
import { ProgressBar } from "@/components/app/atoms/Misc";
import { StatusChip, type Status } from "@/components/app/atoms/StatusChip";
import { Banner, EmptyState, ListRow } from "@/components/app/molecules/Cards";
import { Tabs } from "@/components/app/molecules/Controls";
import { Modal } from "@/components/app/molecules/Overlays";
import { Dropzone, FileRow } from "@/components/app/molecules/Upload";
import { toast } from "@/components/app/molecules/Toast";
import { cn } from "@/lib/cn";
import { CURRENCIES, dateLabel, eventLabel, fileSize, intakeModelName, pct, pctToRatio, type InboxItem, type IntakeItem, type IntakeValue, type SetupVersion } from "@/lib/app/adapters/leases";
import {
  errText, FRAMEWORK_LABEL, type Framework, importErrors, intakeTemplate, memberNameOf, openUrl, reportUrl, useImport, useImportAction, useImportFields, useImports,
  useInbox, useIntakeAction, useIntakeBatch, useIntakeHistory, useIntakeSettings, useItemDraft, useLeaseDecision, useLeasesSetup, useOpenPeriod, usePeriods, useReportKinds,
  useReports, useRequestReport, useSaveEntity, useSetMapping, useSetupDecision, useSubmitImport, useSubmitSetup, useUploadIntake, reviewersOf, standardName,
} from "@/lib/hooks/leases";
import { useRulesInUse } from "@/lib/platform/rulebook";
import { ChangeReview } from "./ChangeReview";
import { LeaseNotesCell } from "./Notes";
import { ACCOUNT_KEYS, accountLabel, Cell, Failed, LeasesHeader, Loading, NUM, TD, TH, when } from "./parts";

const Page = ({ children }: { children: React.ReactNode }) => <div className="mx-auto grid max-w-[1100px] gap-4">{children}</div>;
const chip = (s: string): Status => (["committed", "done", "posted", "approved", "created", "validated", "ready"].includes(s) ? "approved" : ["failed", "error", "cancelled", "rejected", "needs_fixing"].includes(s) ? "terminated" : ["draft"].includes(s) ? "draft" : "pending");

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
            <Button href="/leases?view=drafts">View drafts</Button>
          </span>
        )}
        {!["committed", "cancelled", "committing"].includes(b.status) && <Button variant="danger" onClick={() => run("cancel", "Import cancelled")}>Cancel import</Button>}
      </div>
    </Cell>
  );
}

/* ---------- add leases: one place for contracts, spreadsheets and hand entry ---------- */
const SHEET = /\.(xlsx|xlsm|csv)$/i;
const ACCEPT = ".pdf,.docx,.doc,.odt,.rtf,.png,.jpg,.jpeg,.webp,.xlsx,.xlsm,.csv";
type Opened = { kind: "intake" | "import"; code: string };
/** Contracts and spreadsheets go through the same drop zone; older spreadsheet imports stay openable in the same history. */
export function AddLeases({ batch }: { batch?: string }) {
  const settings = useIntakeSettings();
  const intake = useIntakeHistory();
  const imports = useImports();
  const upload = useUploadIntake();
  const [open, setOpen] = useState<Opened | null>(batch ? { kind: "intake", code: batch } : null);
  const [up, setUp] = useState<number | null>(null);
  const ai = !!(settings.data?.configured && settings.data.aiEnabled);
  const send = (kind: "sheet" | "documents", files: File[]) =>
    new Promise<string>((ok, no) => upload.mutate({ kind, files, onProgress: (i, f) => setUp(((i + f) / files.length) * 100) }, { onSuccess: ok, onError: no }));
  const onFiles = async (files: File[]) => {
    if (!files.length) return;
    if (files.some((f) => f.size > 25 * 1048576)) return toast("Each file can be up to 25 MB");
    const sheets = files.filter((f) => SHEET.test(f.name)), docs = files.filter((f) => !SHEET.test(f.name));
    if (sheets.length > 1) return toast("Add one spreadsheet at a time. It can hold any number of leases.");
    if (docs.length && !ai) return toast("Reading contracts is turned off for this workspace. Upload a spreadsheet, or enter the lease by hand.");
    setUp(0);
    try {
      let code = "";
      if (sheets.length) code = await send("sheet", sheets);
      if (docs.length) code = await send("documents", docs);
      setOpen({ kind: "intake", code });
      toast(`${files.length} file${files.length === 1 ? "" : "s"} uploaded. Reading them now.`);
    } catch (e) { toast(errText(e)); }
    finally { setUp(null); }
  };
  const history = [
    ...(intake.data ?? []).map((b) => ({
      key: `i-${b.code}`, at: String(b.createdAt ?? ""), open: { kind: "intake" as const, code: b.code }, sheet: b.kind === "sheet", status: b.status,
      title: `${b.code} · ${b.fileNames.join(", ") || (b.kind === "sheet" ? "spreadsheet" : "contracts")}`,
      sub: `${b.total} lease${b.total === 1 ? "" : "s"} · ${b.counts.ready + b.counts.needs_review} to confirm · ${b.counts.created} added · ${when(b.createdAt)}`,
    })),
    ...(imports.data ?? []).map((i) => ({
      key: `m-${i.id}`, at: String(i.createdAt ?? ""), open: { kind: "import" as const, code: i.id }, sheet: true, status: i.status,
      title: `${i.id} · ${i.fileName}`, sub: `${i.rowCount} rows · ${i.errors} errors · earlier spreadsheet import · ${when(i.createdAt)}`,
    })),
  ].sort((a, b) => b.at.localeCompare(a.at));
  return (
    <Page>
      <LeasesHeader title="Add leases" sub="Drop signed contracts, amendments or a spreadsheet of leases, as many as you like. We read them and tell new leases from changes to leases you already have; you confirm, and each goes for approval."
        actions={<><Button onClick={() => void openUrl(intakeTemplate()).catch((e) => toast(errText(e)))}>Excel template <Download aria-hidden className="size-3.5" /></Button><Button variant="primary" href="/leases/new">Enter one by hand <PenLine aria-hidden className="size-3.5" /></Button></>} />
      {settings.data && !ai && (
        <Banner tone="info"><b>Reading contracts is off.</b> {settings.data.aiEnabled ? "It isn’t set up on the server yet." : "Komputy turned it off for this workspace. Contact support to turn it back on."} Spreadsheets and entering leases by hand still work.</Banner>
      )}
      {up != null ? <ProgressBar value={up} label="Uploading" /> : (
        <Dropzone onFiles={(f) => void onFiles(f)} accept={ai ? ACCEPT : ".xlsx,.xlsm,.csv"} label={ai ? "Drop contracts, amendments or a spreadsheet" : "Drop a spreadsheet of leases"}
          hint={ai ? "New contracts, addenda, renewals, rent reviews or exit agreements as PDF, Word, scans or photos · or an Excel/CSV list of leases in any layout · up to 25 MB each" : "Excel or CSV, any layout · up to 25 MB"} />
      )}
      {open && (open.kind === "intake" ? <IntakeDetail code={open.code} onClose={() => setOpen(null)} /> : <ImportDetail code={open.code} onClose={() => setOpen(null)} />)}
      <Cell title="Recent uploads">
        {history.length ? history.map((h) => (
          <ListRow key={h.key} lead={h.sheet ? <FileSpreadsheet aria-hidden strokeWidth={1.5} className="size-4 text-blue" /> : <FileText aria-hidden strokeWidth={1.5} className="size-4 text-blue" />}
            title={<span className="truncate">{h.title}</span>} sub={h.sub}
            action={<span className="flex items-center gap-2"><StatusChip status={chip(h.status)}>{h.status.replace(/_/g, " ")}</StatusChip><Button size="sm" onClick={() => setOpen(h.open)}>Open</Button></span>} />
        )) : <EmptyState icon={InboxIcon} title="Nothing uploaded yet" className="border-0">Drop contracts or a spreadsheet above, or enter a lease by hand.</EmptyState>}
      </Cell>
    </Page>
  );
}

function IntakeDetail({ code, onClose }: { code: string; onClose: () => void }) {
  const router = useRouter();
  const q = useIntakeBatch(code);
  const draft = useItemDraft(code), action = useIntakeAction(code);
  const [view, setView] = useState<IntakeItem | null>(null);
  const [changeId, setChangeId] = useState<string | null>(null);
  const reviewers = reviewersOf(useLeasesSetup().data);
  const [picked, setPicked] = useState("");
  const approver = picked || reviewers[0]?.id || "";
  if (!q.data) return q.isLoading ? <Cell title={code}><p className="font-ui text-sm text-body">Loading…</p></Cell> : <Failed error={q.error} />;
  const b = q.data;
  const run = (a: "commit" | "cancel", ok: string) => action.mutate({ action: a, ...(a === "commit" && changes && { approverId: approver }) }, { onSuccess: () => toast(ok), onError: (e) => toast(errText(e)) });
  // Confirm and Edit both create the draft; Edit then opens it in the lease editor
  const make = (it: IntakeItem, edit: boolean) => draft.mutate({ id: it.id }, {
    onSuccess: (r) => { setView(null); if (edit) router.push(`/leases/new?id=${r.leaseId}`); else toast(`${it.ref}: draft created`); },
    onError: (e) => toast(errText(e)),
  });
  const busy = ["uploading", "processing", "committing"].includes(b.status);
  const openItems = b.items?.filter((it) => ["ready", "needs_review", "approved"].includes(it.status)) ?? [];
  const open = openItems.length, changes = openItems.filter((it) => it.action === "amend").length;
  const canAct = (it: IntakeItem) => b.status === "review" && it.action !== "amend" && !it.leaseId && ["ready", "needs_review", "approved"].includes(it.status);
  const change = changeId ? b.items?.find((it) => it.id === changeId) : undefined;
  const sent = b.items?.filter((it) => it.action === "amend" && it.status === "created").length ?? 0;
  const held = b.items?.filter((it) => it.status === "waiting").length ?? 0;
  /** The lease an amendment changes: an existing one, or a new one from this upload. */
  const leaseOf = (it: IntakeItem) => it.target ? `${it.target.code} · ${it.target.name}` : it.waitsFor ? (() => { const s = b.items?.find((x) => x.id === it.waitsFor); return s ? `${s.ref} · ${s.name} (new, in this upload)` : null; })() : null;
  const releasable = (it: IntakeItem) => b.status === "done" && it.action === "amend" && (it.status === "ready" || it.status === "needs_review");
  const drafted = b.items?.filter((it) => it.action !== "amend" && it.status === "created").length ?? 0;
  return (
    <Cell title={`${b.code} · ${b.kind === "sheet" ? "spreadsheet" : "contracts"}`} right={<span className="flex items-center gap-2"><StatusChip status={chip(b.status)}>{b.status}</StatusChip><Button size="sm" variant="ghost" onClick={onClose}>Close</Button></span>}>
      {busy && <div aria-live="polite" className="mb-3 flex items-center gap-3"><ProgressBar value={b.total ? (b.progress / b.total) * 100 : 0} label="Intake progress" className="flex-1" /><span className="font-mono text-xs tabular-nums">{b.progress} / {b.total}</span></div>}
      {b.mapping && b.status === "review" && b.kind === "sheet" && <p className="mb-3 font-ui text-sm text-body">Sheets: {b.mapping.map((s) => `${s.sheet} (${s.role})`).join(", ")}</p>}
      {b.items?.length ? (
        <div className="-mx-5 overflow-x-auto">
          <table className="w-full min-w-[640px] font-ui text-sm">
            <thead><tr><th className={TH}>Lease</th><th className={TH}>Source</th><th className={TH}>Status</th><th className={TH}><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {b.items.map((it) => (
                <tr key={it.id}>
                  <td className={cn(TD, "max-w-64 truncate")} title={it.name}>
                    {it.action === "amend"
                      ? <><span className="font-mono text-xs text-blue">Change</span> {leaseOf(it) ?? <span className="text-bad">lease not found</span>}<span className="block text-xs text-body">{eventLabel(it.fields.change_kind?.value ?? "") || "Type of change to confirm"}{it.fields.effective_date?.value ? ` · from ${dateLabel(it.fields.effective_date.value)}` : ""}</span></>
                      : <><span className="font-mono text-xs">{it.ref}</span> {it.name}</>}
                    {it.message && <span className="block text-xs text-bad">{it.message}</span>}
                    {it.status === "waiting" && <span className="block text-xs text-body">Goes for approval once {it.target?.code ?? "its lease"} is approved. Nothing to upload again.</span>}
                    {releasable(it) && <span className="block text-xs text-ok">{it.target?.code ?? "Its lease"} is approved: send this change for approval.</span>}</td>
                  <td className={cn(TD, "max-w-40 truncate text-body")}>{it.fileName ?? "-"}{b.kind === "documents" && it.model && <span className="block text-xs text-subtle">Read by {intakeModelName(it.model)} · ${(it.cost ?? 0).toFixed(2)}</span>}</td>
                  <td className={TD}><StatusChip status={chip(it.status)}>{it.status === "needs_review" || it.status === "ready" ? "to confirm" : it.status === "waiting" ? "waits for its lease" : it.action === "amend" && it.status === "created" ? "sent for approval" : it.status}</StatusChip></td>
                  <td className={TD}><span className="flex gap-1.5">
                    {it.action === "amend" ? (it.status === "created" && it.leaseId ? <Button size="sm" href={`/leases/${it.leaseId}`}>Open lease</Button>
                      : it.status !== "extracting" && !it.message && <Button size="sm" variant={b.status === "review" || releasable(it) ? "primary" : "secondary"} onClick={() => setChangeId(it.id)}>{b.status === "review" || releasable(it) ? "Review change" : "View"}</Button>)
                    : it.leaseId ? <Button size="sm" href={`/leases/new?id=${it.leaseId}`}>Open draft</Button> : it.status !== "extracting" && it.status !== "error" && <Button size="sm" onClick={() => setView(it)}>Preview</Button>}
                    {canAct(it) && <Button size="sm" variant="primary" loading={draft.isPending && draft.variables?.id === it.id} onClick={() => make(it, false)}>Confirm</Button>}
                    {canAct(it) && <Button size="sm" onClick={() => make(it, true)}>Edit</Button>}
                  </span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : !busy && <p className="font-ui text-sm text-body">No items in this batch.</p>}
      {b.status === "review" && (
        <div className="mt-4 flex flex-wrap items-end gap-2">
          {open > 1 && changes > 0 && <Field label={`${changes} change${changes === 1 ? "" : "s"} to existing leases go to`} className="w-64">
            <Select value={approver} onChange={(e) => setPicked(e.target.value)}>{reviewers.length ? reviewers.map((m) => <option key={m.id} value={m.id}>{m.name} · {m.role}</option>) : <option value="">No reviewer available</option>}</Select>
          </Field>}
          {open > 1 && <Button variant="primary" loading={action.isPending} disabledReason={changes && !approver ? "No reviewer available" : undefined}
            onClick={() => run("commit", changes === open ? "Sending the changes for approval…" : changes ? "Creating drafts and sending the changes for approval…" : "Creating drafts…")}>Confirm all ({open})</Button>}
          <Button variant="danger" onClick={() => run("cancel", "Batch cancelled")}>Cancel batch</Button>
        </div>
      )}
      {b.status === "done" && (sent > 0 || drafted > 0) && <div className="mt-4 flex flex-wrap items-center gap-3">
        {drafted > 0 && <Button href="/leases?view=drafts">View the new drafts</Button>}
        {sent > 0 && <span className="font-ui text-sm text-body">{sent} change{sent === 1 ? "" : "s"} to existing leases sent for approval.</span>}
      </div>}
      {b.status === "done" && held > 0 && <p className="mt-2 font-ui text-sm text-body">{held} change{held === 1 ? " waits" : "s wait"} for {held === 1 ? "its lease" : "their leases"} to be approved, then {held === 1 ? "it is" : "they are"} ready to send here. You’ll get a notification.</p>}
      {change && <ChangeReview key={change.id} code={code} it={change} leaseLabel={leaseOf(change)} onClose={() => setChangeId(null)} />}
      {view && <IntakePreview it={view} busy={draft.isPending} canAct={canAct(view)} onClose={() => setView(null)} onConfirm={() => make(view, false)} onEdit={() => make(view, true)} />}
    </Cell>
  );
}

const label = (k: string) => k.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());

/** Everything read from the contract, with where it was found. Checks are hints, not gates; errors must be fixed in Edit. */
function IntakePreview({ it, busy, canAct, onClose, onConfirm, onEdit }: { it: IntakeItem; busy: boolean; canAct: boolean; onClose: () => void; onConfirm: () => void; onEdit: () => void }) {
  const errors = it.issues.filter((i) => i.level === "error");
  const hints = it.issues.filter((i) => i.level !== "error");
  const val = (v?: IntakeValue) => (
    <span title={v?.quote ? `“${v.quote}”${v.page ? ` (page ${v.page})` : ""}` : undefined} className={cn(v?.confidence === "low" && "bg-ochre-wash")}>
      {v?.value ?? <span className="text-subtle">-</span>}
    </span>
  );
  const rows = Object.entries(it.fields).filter(([, v]) => v?.value);
  return (
    <Modal open onOpenChange={(o) => !o && onClose()} title={`${it.ref} · ${it.name}`} description="Hover a value to see the contract text it came from. Highlighted values are worth a second look." width={720}>
      {errors.length > 0 && <Banner tone="danger" className="mb-3">{errors.map((e) => e.message).join(" ")} Use Edit to fix.</Banner>}
      {hints.length > 0 && <ul className="mb-3 list-disc pl-5 font-ui text-xs text-body">{hints.map((h, i) => <li key={i}>{label(h.field)}: {h.message}</li>)}</ul>}
      <dl className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-x-4 gap-y-1.5 font-ui text-sm">
        {rows.map(([k, v]) => <div key={k} className="contents"><dt className="text-subtle">{label(k)}</dt><dd>{val(v)}</dd></div>)}
      </dl>
      {(["payments", "options", "components"] as const).map((n) => it.arrays[n]?.length > 0 && (
        <div key={n} className="mt-4 overflow-x-auto">
          <p className="mb-1 font-mono text-xs uppercase">{n}</p>
          <table className="w-full font-ui text-xs">
            <thead><tr>{Object.keys(it.arrays[n][0]).map((c) => <th key={c} className={TH}>{label(c)}</th>)}</tr></thead>
            <tbody>{it.arrays[n].map((r, i) => <tr key={i}>{Object.keys(it.arrays[n][0]).map((c) => <td key={c} className={TD}>{val(r[c])}</td>)}</tr>)}</tbody>
          </table>
        </div>
      ))}
      {canAct && <div className="mt-5 flex justify-end gap-2">
        <Button onClick={onEdit} loading={busy}>Edit</Button>
        <Button variant="primary" loading={busy} disabledReason={errors.length ? "Fix the errors in Edit first" : undefined} onClick={onConfirm}>Confirm</Button>
      </div>}
    </Modal>
  );
}

/* ---------- approvals: shown on the Leases page ---------- */
type Box = "waiting" | "submitted" | "done";
const itemHref = (m: InboxItem) => (m.leaseId ? `/leases/${m.leaseId}` : m.type === "setup" ? "/leases/setup" : m.type === "journal" ? "/leases/close" : "/leases");
export function Approvals() {
  const q = useInbox();
  const [box, setBox] = useState<Box>("waiting");
  const decide = useLeaseDecision(), setupDecide = useSetupDecision();
  const [ret, setRet] = useState<InboxItem | null>(null);
  const [text, setText] = useState("");
  if (!q.data) return <Cell title="Approvals"><p className="font-ui text-sm text-body">{q.isLoading ? "Loading…" : "Couldn’t load approvals."}</p></Cell>;
  const items = q.data[box];
  const approve = (m: InboxItem, ok: boolean, comment = "") => {
    const done = { onSuccess: () => toast(`${m.lease ?? m.title} ${ok ? "approved" : "returned"}`), onError: (e: unknown) => toast(errText(e)) };
    if (m.type === "setup" && m.setupKind && m.version != null) setupDecide.mutate({ kind: m.setupKind, version: m.version, approve: ok, comment }, done);
    else if (m.leaseId && m.rev != null) decide.mutate({ id: m.leaseId, rev: m.rev, approve: ok, text: comment }, done);
  };
  return (
    <Cell title="Approvals">
      <Tabs label="Approvals" value={box} onChange={setBox} items={[{ value: "waiting", label: "Waiting for you", count: q.data.waiting.length }, { value: "submitted", label: "Sent by you", count: q.data.submitted.length }, { value: "done", label: "Done", count: q.data.done.length }]} />
      <div className="-mx-5 mt-2 max-h-80 overflow-y-auto">
        {items.length ? items.map((m) => (
          <ListRow key={m.id} unread={box === "waiting"} lead={<Mail aria-hidden strokeWidth={1.5} className="size-4 text-blue" />} title={<span className="truncate">{m.title}</span>} sub={`${m.meta}${m.at ? ` · ${when(m.at)}` : ""}${m.returnComment ? ` · “${m.returnComment}”` : ""}`}
            action={<span className="flex items-center gap-2">
              {box === "waiting" && m.type !== "journal" ? <>
                <Button size="sm" variant="primary" onClick={() => approve(m, true)}>Approve</Button>
                <Button size="sm" onClick={() => setRet(m)}>Send back</Button>
              </> : <StatusChip status={chip(m.status)}>{m.status.replace(/_/g, " ")}</StatusChip>}
              <Button size="sm" href={itemHref(m)}>Open</Button>
            </span>} />
        )) : <p className="px-5 py-3 font-ui text-sm text-body">{box === "waiting" ? "Nothing is waiting for your approval." : "Nothing here yet."}</p>}
      </div>
      <Modal open={!!ret} onOpenChange={(o) => !o && setRet(null)} title={`Send back ${ret?.lease ?? ret?.title}`} description="Tell the preparer what to fix. It goes back to them as a draft.">
        <form className="mt-4 grid gap-3" onSubmit={(e) => { e.preventDefault(); if (ret) approve(ret, false, text.trim()); setRet(null); setText(""); }}>
          <Textarea autoFocus rows={3} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} aria-label="Comment" />
          <Button type="submit" variant="primary" disabled={text.trim().length < 3} className="justify-center">Send back with comment</Button>
        </form>
      </Modal>
    </Cell>
  );
}

/* ---------- reports ---------- */
export function LeaseReports() {
  const kinds = useReportKinds();
  const files = useReports();
  const standard = standardName(useLeasesSetup().data);
  const periods = usePeriods().data ?? [];
  const closed = periods.filter((p) => p.status === "locked");
  const [period, setPeriod] = useState<string>();
  const p = period ?? closed.at(-1)?.key ?? periods.at(-1)?.key ?? "";
  const req = useRequestReport();
  if (kinds.isLoading) return <Loading />;
  if (!kinds.data) return <Failed error={kinds.error} retry={() => kinds.refetch()} />;
  return (
    <Page>
      <LeasesHeader title="Reports" sub={`The ${standard} notes and supporting reports for the period you pick, from the approved schedules.`}
        actions={<Select aria-label="Period" value={p} onChange={(e) => setPeriod(e.target.value)} className="w-44">{periods.map((x) => <option key={x.key} value={x.key}>{dateLabel(x.key)}{x.status === "locked" ? " · locked" : ""}</option>)}</Select>} />
      <LeaseNotesCell period={p} />
      <div className="grid gap-3 sm:grid-cols-2">
        {kinds.data.filter((r) => r.kind !== "disclosure").map((r) => (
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
type Kind = "policies" | "curves" | "gl" | "fx";
type FxRate = { currency: string; month: string; closing: string; average: string };
/** One rate per line: currency, month, closing, average. Returns the rates or the first line that doesn't read. */
function parseRates(text: string): { rates: FxRate[]; error?: string } {
  const rates: FxRate[] = [];
  for (const [i, raw] of text.split(/\r?\n/).entries()) {
    const line = raw.trim();
    if (!line) continue;
    const [currency = "", month = "", closing = "", average = ""] = line.split(/[,;\t]/).map((x) => x.trim().replace(/\s/g, ""));
    if (!/^[A-Za-z]{3}$/.test(currency) || !/^\d{4}-\d{2}$/.test(month) || !(Number(closing) > 0) || !(Number(average) > 0))
      return { rates, error: `Line ${i + 1} should read like: USD, 2026-12, 1305.20, 1298.40` };
    rates.push({ currency: currency.toUpperCase(), month, closing, average });
  }
  return { rates };
}
const META = new Set(["kind", "version", "effectiveFrom", "status", "reason", "createdBy", "createdAt", "approvedBy", "approvedAt", "comments", "decidedBy", "decidedAt"]);
const dataOf = (v: SetupVersion) => Object.fromEntries(Object.entries(v).filter(([k]) => !META.has(k)));
const latestOf = (vs: SetupVersion[]) => [...vs].sort((a, b) => b.version - a.version)[0] as SetupVersion | undefined;
const TITLE: Record<Kind, string> = { curves: "Incremental borrowing rate curve", policies: "Accounting policies", gl: "GL accounts", fx: "Exchange rates" };

export function LeaseSetup() {
  const q = useLeasesSetup();
  const save = useSaveEntity(), open = useOpenPeriod();
  const [editing, setEditing] = useState<Kind | null>(null);
  const [ent, setEnt] = useState<{ name: string; bookName: string; currency: string; framework: Framework; ifrs18From: string; interestPaidActivity: "financing" | "operating" } | null>(null);
  if (q.isLoading) return <Loading />;
  if (!q.data) return <Failed error={q.error} retry={() => q.refetch()} />;
  const s = q.data, name = memberNameOf(s);
  const saved: Framework = s.book?.framework === "SMES" ? "SMES" : "IFRS16";
  const e = ent ?? { name: s.entity?.name ?? "", bookName: s.book?.name ?? "IFRS 16 book", currency: s.entity?.currency ?? "USD", framework: saved,
    ifrs18From: s.entity?.ifrs18From ?? "", interestPaidActivity: s.entity?.interestPaidActivity ?? "financing" };
  const required18 = s.entity?.ifrs18Required ?? "2027-01-01";
  const early18 = [1, 2].map((n) => `${Number(required18.slice(0, 4)) - n}${required18.slice(4)}`);
  const last = s.periods.at(-1)?.key;
  const nextKey = last ? (() => { const [y, m] = last.split("-").map(Number); return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`; })() : new Date().toISOString().slice(0, 7);
  return (
    <Page>
      <LeasesHeader title="Settings" sub={<>Your company, its months, and the policies, borrowing rates and ledger accounts the calculations use. {s.steps.map((x) => `${x.label}: ${x.status}`).join(" · ")}</>} />
      <Cell title="Entity">
        <form className="grid gap-3 sm:grid-cols-[2fr_2fr_1fr_2fr_auto] sm:items-end" onSubmit={(ev) => { ev.preventDefault(); save.mutate({ ...e, ifrs18From: e.ifrs18From || null, country: s.entity?.country, fyStartMonth: s.entity?.fyStartMonth }, { onSuccess: (r) => { toast(r.recalculated ? `Entity saved. Recalculating ${r.recalculated} lease${r.recalculated === 1 ? "" : "s"} under ${FRAMEWORK_LABEL[e.framework]}` : "Entity saved"); setEnt(null); }, onError: (er) => toast(errText(er)) }); }}>
          <Field label="Legal name"><Input value={e.name} maxLength={200} onChange={(x) => setEnt({ ...e, name: x.target.value })} /></Field>
          <Field label="Book"><Input value={e.bookName} maxLength={200} onChange={(x) => setEnt({ ...e, bookName: x.target.value })} /></Field>
          <Field label="Currency"><Input value={e.currency} maxLength={8} onChange={(x) => setEnt({ ...e, currency: x.target.value.toUpperCase() })} /></Field>
          <Field label="Accounting framework">
            <Select value={e.framework} onChange={(x) => setEnt({ ...e, framework: x.target.value as Framework })}>
              {(Object.keys(FRAMEWORK_LABEL) as Framework[]).map((f) => <option key={f} value={f}>{FRAMEWORK_LABEL[f]}</option>)}
            </Select>
          </Field>
          <Button type="submit" loading={save.isPending} disabled={!ent}>Save</Button>
        </form>
        {e.framework === "IFRS16" && (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Field label="IFRS 18 presentation from" hint="IFRS 18 changes where lease amounts are presented, not the amounts. Comparatives are restated.">
              <Select value={e.ifrs18From} onChange={(x) => setEnt({ ...e, ifrs18From: x.target.value })}>
                <option value="">{dateLabel(required18.slice(0, 7))}: the first year it is required</option>
                {early18.map((d) => <option key={d} value={d}>{dateLabel(d.slice(0, 7))}: applied early</option>)}
              </Select>
            </Field>
            <Field label="Lease interest paid, in the cash flow statement" hint="Financing unless your main business is investing or lending to customers (IAS 7.34B)">
              <Select value={e.interestPaidActivity} onChange={(x) => setEnt({ ...e, interestPaidActivity: x.target.value as "financing" | "operating" })}>
                <option value="financing">Financing activities (IAS 7.34A)</option>
                <option value="operating">Operating activities (main business is investing or lending)</option>
              </Select>
            </Field>
          </div>
        )}
        {e.framework !== saved && (
          <p className="mt-3 text-sm text-ochre">
            {e.framework === "SMES"
              ? "Under IFRS for SMEs each lease is a finance lease (on the balance sheet) or an operating lease (an expense). Komputy suggests the class for every lease and recalculates them all; a reviewer confirms each one on its lease page."
              : "Under IFRS 16 every lease except short-term and low-value ones goes on the balance sheet. Komputy recalculates every lease."}
          </p>
        )}
      </Cell>
      <Cell title="Periods" right={<Button size="sm" loading={open.isPending} onClick={() => open.mutate(nextKey, { onSuccess: () => toast(`${dateLabel(nextKey)} opened`), onError: (er) => toast(errText(er)) })}>Open {dateLabel(nextKey)}</Button>}>
        <ul className="flex flex-wrap gap-2">{s.periods.map((p) => <li key={p.key} className="border border-line px-2 py-1 font-mono text-xs uppercase">{dateLabel(p.key)} · {p.status}</li>)}</ul>
      </Cell>
      {(["curves", "fx", "policies", "gl"] as Kind[]).map((k) => <SetupKindCell key={k} kind={k} versions={s[k] ?? []} name={name} canDecide={s.role === "administrator" || s.role === "reviewer"} meId={s.meId} onEdit={() => setEditing(k)} />)}
      <IntakeAiCell />
      <RulesCell />
      {editing && <SetupEditor key={editing} kind={editing} base={latestOf(s[editing] ?? [])} functional={s.entity?.currency ?? ""} onClose={() => setEditing(null)} />}
    </Page>
  );
}

/** The IFRS provisions Komputy applies today (kept by Komputy, read-only here), and approved changes still to come. */
function RulesCell() {
  const q = useRulesInUse();
  const [open, setOpen] = useState<string | null>(null);
  if (!q.data) return null;
  const { rules, upcoming } = q.data;
  return (
    <Cell title="IFRS rules in use" sub={`${rules.length} provisions Komputy applies, kept up to date as the standards change`}>
      {upcoming.length > 0 && (
        <Banner tone="info">
          <b className="block">Coming into force</b>
          {upcoming.map((r) => <span key={r.id} className="block">{r.title} ({r.framework} {r.ref}) from {dateLabel(r.effectiveFrom)}</span>)}
        </Banner>
      )}
      <ul className="flex flex-col divide-y divide-line font-ui text-sm">
        {rules.map((r) => (
          <li key={r.id} className="py-2">
            <button type="button" className="flex w-full items-baseline gap-3 text-left" aria-expanded={open === r.id} onClick={() => setOpen(open === r.id ? null : r.id)}>
              <span className="font-medium text-ink">{r.title}</span>
              <span className="ml-auto shrink-0 font-mono text-xs text-subtle">{r.framework} {r.ref}</span>
            </button>
            {open === r.id && <p className="mt-1.5 text-body">{r.summary}</p>}
          </li>
        ))}
      </ul>
    </Cell>
  );
}

/** AI contract reading is on for every workspace; only Komputy staff can turn it off. */
function IntakeAiCell() {
  const v = useIntakeSettings().data;
  if (!v) return null;
  return (
    <Cell title="AI contract reading" sub={`This month: ${v.spend.contracts} contract${v.spend.contracts === 1 ? "" : "s"} · $${v.spend.cost.toFixed(2)}`} right={<span className="font-ui text-sm">{v.aiEnabled && v.configured ? "On" : "Off"}</span>}>
      <p className="font-ui text-sm text-subtle">{v.aiEnabled ? "PDF, Word and image contracts uploaded in Intake are read automatically." : "Turned off for this workspace by Komputy. Contact support to turn it back on."}</p>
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
      {kind === "curves" && Array.isArray(d.points) && (() => {
        // one row per currency: a lease is discounted at the rate in its own currency (IFRS 16.26)
        const pts = d.points as { rate: string; currency: string; termYears: number }[];
        const terms = [...new Set(pts.map((p) => p.termYears))].sort((a, b) => a - b), curs = [...new Set(pts.map((p) => p.currency))].sort();
        return (
          <div className="-mx-5 overflow-x-auto"><table className="w-full min-w-[420px] font-ui text-sm">
            <thead><tr><th className={TH}>Currency</th>{terms.map((y) => <th key={y} className={cn(TH, "text-right")}>{y} yr</th>)}</tr></thead>
            <tbody>{curs.map((c) => <tr key={c}><td className={TD}>{c}</td>{terms.map((y) => { const p = pts.find((x) => x.currency === c && x.termYears === y); return <td key={y} className={cn(TD, NUM)}>{p ? `${pct(p.rate)?.toFixed(2)}%` : "-"}</td>; })}</tr>)}</tbody>
          </table></div>
        );
      })()}
      {kind === "fx" && (
        Array.isArray(d.rates) && d.rates.length ? (
          <div className="-mx-5 overflow-x-auto"><table className="w-full min-w-[420px] font-ui text-sm">
            <thead><tr><th className={TH}>Currency</th><th className={TH}>Month</th><th className={cn(TH, "text-right")}>Closing</th><th className={cn(TH, "text-right")}>Average</th></tr></thead>
            <tbody>{(d.rates as FxRate[]).slice(-12).reverse().map((r) => <tr key={`${r.currency}${r.month}`}><td className={TD}>{r.currency}</td><td className={TD}>{dateLabel(r.month)}</td><td className={cn(TD, NUM)}>{r.closing}</td><td className={cn(TD, NUM)}>{r.average}</td></tr>)}</tbody>
          </table><p className="px-5 pt-2 font-ui text-xs text-body">Latest 12 shown · source: {String(d.source ?? "")}</p></div>
        ) : <p className="font-ui text-sm text-body">Only needed for leases in another currency. Each month needs a closing rate (for what you owe) and an average rate (for the month&rsquo;s rent and interest) (IAS 21).</p>
      )}
      {kind === "gl" && typeof d.accounts === "object" && <ul className="grid gap-1 font-mono text-sm sm:grid-cols-2">{Object.entries(d.accounts as Record<string, string>).map(([k, v]) => <li key={k}>{v} · <span className="font-ui text-body">{accountLabel(k)}</span></li>)}</ul>}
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
function SetupEditor({ kind, base, functional, onClose }: { kind: Kind; base?: SetupVersion; functional: string; onClose: () => void }) {
  const submit = useSubmitSetup();
  const d = base ? dataOf(base) : {};
  const [points, setPoints] = useState(() => ((d.points as { rate: string; currency: string; termYears: number }[] | undefined) ?? []).map((p) => ({ ...p, pctText: String(pct(p.rate) ?? "") })));
  // every engine account, so one the mapping never listed (exchange differences, a sale and leaseback) can be mapped too
  const [accounts, setAccounts] = useState(() => { const was = (d.accounts as Record<string, string> | undefined) ?? {}; return { ...Object.fromEntries(ACCOUNT_KEYS.map((k) => [k, ""])), ...was }; });
  const [scalars, setScalars] = useState(() => Object.fromEntries(Object.entries(d).filter(([, v]) => typeof v === "string" || typeof v === "number" || typeof v === "boolean").map(([k, v]) => [k, String(v)])));
  const [addCur, setAddCur] = useState("");
  const curveCurs = [...new Set(points.map((p) => p.currency))];
  const [eff, setEff] = useState(new Date().toISOString().slice(0, 10));
  const [source, setSource] = useState(() => String(d.source ?? ""));
  const [rateText, setRateText] = useState(() => ((d.rates as FxRate[] | undefined) ?? []).map((r) => [r.currency, r.month, r.closing, r.average].join(", ")).join("\n"));
  const fxParsed = kind === "fx" ? parseRates(rateText) : { rates: [] as FxRate[] };
  const fxErr = kind !== "fx" ? undefined : fxParsed.error ?? (!fxParsed.rates.length ? "Add at least one rate" : !source.trim() ? "Say where the rates come from" : undefined);
  const [reason, setReason] = useState("");
  const data =
    kind === "curves" ? { ...d, points: points.filter((p) => p.pctText.trim()).map(({ pctText, ...p }) => ({ ...p, rate: pctToRatio(pctText) })) } // a blank point is left out
    : kind === "gl" ? { ...d, accounts: Object.fromEntries(Object.entries(accounts).filter(([, v]) => v.trim())) } // a blank one is an account you don't use
    : kind === "fx" ? { source: source.trim(), rates: fxParsed.rates }
    : { ...d, ...Object.fromEntries(Object.entries(scalars).map(([k, v]) => [k, typeof d[k] === "boolean" ? v === "true" : typeof d[k] === "number" ? Number(v) : v])) };
  return (
    <Modal open onOpenChange={(o) => !o && onClose()} title={`New version · ${TITLE[kind]}`} description="It takes effect once someone else approves it." width={560}>
      <form className="mt-4 grid max-h-[70vh] gap-3 overflow-y-auto" onSubmit={(e) => { e.preventDefault(); submit.mutate({ kind, data, effectiveFrom: eff, reason: reason.trim() }, { onSuccess: (r) => { toast(`v${r.version} sent for approval`); onClose(); }, onError: (er) => toast(errText(er)) }); }}>
        {kind === "curves" && <>
          {curveCurs.map((c) => (
            <fieldset key={c} className="grid gap-2">
              <legend className="mb-1 font-mono text-xs uppercase text-body">{c}</legend>
              <div className="grid grid-cols-3 gap-2">{points.map((p, i) => p.currency !== c ? null : <Field key={`${c}-${p.termYears}`} label={`${p.termYears} yr (%)`}><Input inputMode="decimal" value={p.pctText} onChange={(e) => setPoints(points.map((x, j) => (j === i ? { ...x, pctText: e.target.value } : x)))} /></Field>)}</div>
            </fieldset>
          ))}
          {/* a lease is discounted at a rate in its own currency (IFRS 16.26): a currency the curve lacks is added here */}
          <div className="flex items-end gap-2">
            <Field label="Add a currency" className="flex-1"><Select value={addCur} onChange={(e) => setAddCur(e.target.value)}><option value="">Choose…</option>{CURRENCIES.filter((c) => !curveCurs.includes(c)).map((c) => <option key={c} value={c}>{c}</option>)}</Select></Field>
            <Button type="button" disabledReason={addCur ? undefined : "Choose a currency"} onClick={() => { setPoints([...points, ...[1, 3, 5, 10].map((y) => ({ currency: addCur, termYears: y, rate: "", pctText: "" }))]); setAddCur(""); }}>Add</Button>
          </div>
        </>}
        {kind === "fx" && (<>
          <Field label="Where the rates come from *" hint="For example the central bank's published rates"><Input value={source} maxLength={300} onChange={(e) => setSource(e.target.value)} /></Field>
          <Field label={`Rates: ${functional || "your currency"} for one unit of the lease currency`} hint="One per line: currency, month, closing rate (last day of the month), average rate for the month" error={rateText.trim() ? fxParsed.error : undefined}>
            <Textarea rows={8} className="font-mono" value={rateText} placeholder={"USD, 2026-12, 1305.20, 1298.40"} onChange={(e) => setRateText(e.target.value)} />
          </Field>
        </>)}
        {kind === "gl" && <div className="grid gap-2 sm:grid-cols-2">{Object.entries(accounts).map(([k, v]) => <Field key={k} label={accountLabel(k)}><Input value={v} onChange={(e) => setAccounts({ ...accounts, [k]: e.target.value })} className="font-mono" /></Field>)}</div>}
        {kind === "policies" && <div className="grid gap-2 sm:grid-cols-2">{Object.entries(scalars).map(([k, v]) => <Field key={k} label={k.replace(/([A-Z])/g, " $1").toLowerCase()}><Input value={v} onChange={(e) => setScalars({ ...scalars, [k]: e.target.value })} /></Field>)}</div>}
        {!base && kind !== "fx" && <p className="flex items-center gap-2 font-ui text-sm text-body"><AlertCircle aria-hidden className="size-4" />No earlier version to start from.</p>}
        <Field label="Effective from"><DateField value={eff} onValueChange={setEff} /></Field>
        <Field label="Reason *"><Textarea rows={2} maxLength={2000} value={reason} onChange={(e) => setReason(e.target.value)} /></Field>
        <Button type="submit" variant="primary" loading={submit.isPending} disabled={!reason.trim() || (!base && kind !== "fx")} disabledReason={fxErr} className="justify-center">Submit for approval</Button>
      </form>
    </Modal>
  );
}
