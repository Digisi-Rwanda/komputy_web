"use client";
import { useState } from "react";
import { FileText } from "lucide-react";
import { DateField } from "@/components/app/atoms/Field";
import { Dropzone } from "@/components/app/molecules/Upload";
import { Button, ConfirmModal, Input, PageShell, Sheet, Textarea, ToneBadge, toast } from "@/components/app/platform/kit";
import { day, Empty, Failed, Field, Loading, Panel } from "@/components/app/platform/shared";
import { ApiError } from "@/lib/api/client";
import { useSession } from "@/lib/auth/session";
import { amendmentUrl, APPLIES, CHANGE, useDecideRule, useDraftRule, usePatchRule, useRulebook, useUploadAmendment, type Rule, type RuleUpload } from "@/lib/platform/rulebook";

const err = (e: unknown) => (e instanceof ApiError ? e.message : "Something went wrong. Try again.");
const UPLOAD_TONE = { uploading: "neutral", reading: "info", done: "positive", failed: "negative" } as const;
const UPLOAD_LABEL = { uploading: "Uploading", reading: "Reading", done: "Read", failed: "Failed" } as const;
const openFile = (id: string) => amendmentUrl(id).then(({ url }) => window.open(url, "_blank", "noopener")).catch((e) => toast(err(e)));

/** Staff console: the IFRS rulebook. Upload an amendment, check what the AI proposes, approve it with its effective date. */
export function Rulebook() {
  const q = useRulebook();
  const isAdmin = useSession().staff === "admin";
  const upload = useUploadAmendment();
  const [history, setHistory] = useState<string | null>(null);
  if (q.isLoading) return <PageShell title="IFRS rulebook"><Loading /></PageShell>;
  if (!q.data) return <PageShell title="IFRS rulebook"><Failed error={q.error ?? new Error("")} /></PageShell>;
  const { rules, inForce, uploads, today } = q.data;
  const drafts = rules.filter((r) => r.status === "draft");
  const live = rules.filter((r) => inForce.includes(r.id));
  const coming = rules.filter((r) => r.status === "approved" && r.effectiveFrom > today).sort((a, b) => a.effectiveFrom.localeCompare(b.effectiveFrom));
  const onFiles = async (fs: File[]) => {
    for (const f of fs) {
      try { await upload.mutateAsync(f); toast(`${f.name} uploaded. The AI is reading it.`); } catch (e) { toast(err(e)); }
    }
  };
  return (
    <PageShell
      title="IFRS rulebook"
      description="The provisions Komputy's lease calculations, checks and disclosures follow. Upload an amendment to the standard: the AI proposes the changes, and nothing applies until an admin approves it with the date it takes effect. Every workspace sees the rules in force under Leases › Settings."
    >
      <Panel title="Upload an amendment">
        {isAdmin ? (
          <Dropzone onFiles={onFiles} accept=".pdf,.docx" label={upload.isPending ? "Uploading…" : "Drop the amendment here, or choose a file"} hint="PDF or Word, up to 20 MB. An IFRS 16 amendment, IFRS 18, or the IFRS for SMEs Standard." />
        ) : <Empty>Only Komputy admins can change the rulebook.</Empty>}
        {uploads.length > 0 && (
          <ul className="flex flex-col divide-y divide-line-2 text-sm">
            {uploads.slice(0, 8).map((u) => <UploadRow key={u.id} u={u} />)}
          </ul>
        )}
      </Panel>

      <Panel title={`Waiting for approval (${drafts.length})`}>
        {drafts.length ? drafts.map((r) => <DraftCard key={r.id} r={r} current={live.find((x) => x.key === r.key) ?? null} canDecide={isAdmin} />)
          : <Empty>No proposed changes. Upload an amendment, or amend a provision below.</Empty>}
      </Panel>

      {coming.length > 0 && (
        <Panel title="Coming into force">
          <RuleTable rows={coming} onOpen={setHistory} />
        </Panel>
      )}

      <Panel title={`In force today (${live.length})`}>
        <RuleTable rows={live} onOpen={setHistory} canAmend={isAdmin} />
      </Panel>

      <Sheet open={!!history} onOpenChange={(o) => !o && setHistory(null)}>
        {history && <History rows={rules.filter((r) => r.key === history)} />}
      </Sheet>
    </PageShell>
  );
}

function UploadRow({ u }: { u: RuleUpload }) {
  return (
    <li className="flex flex-wrap items-center gap-3 py-2.5">
      <FileText className="size-4 text-subtle" />
      <button type="button" className="font-medium text-ink underline-offset-2 hover:underline" onClick={() => openFile(u.id)}>{u.fileName}</button>
      <ToneBadge tone={UPLOAD_TONE[u.status]}>{UPLOAD_LABEL[u.status]}</ToneBadge>
      <span className="text-subtle">
        {u.status === "done" ? (u.proposals ? `${u.proposals} proposed change${u.proposals === 1 ? "" : "s"}` : u.message) : u.status === "failed" ? u.message : null}
      </span>
      <span className="ml-auto text-subtle">{day(u.createdAt)}{u.cost ? ` · $${Number(u.cost).toFixed(2)}` : ""}</span>
    </li>
  );
}

function RuleTable({ rows, onOpen, canAmend }: { rows: Rule[]; onOpen: (key: string) => void; canAmend?: boolean }) {
  const draft = useDraftRule();
  const amend = (r: Rule) =>
    draft.mutate(
      { key: r.key, change: "amend", framework: r.framework, ref: r.ref, title: r.title, summary: r.summary, params: r.params, applies: r.applies, effectiveFrom: new Date().toISOString().slice(0, 10) },
      { onSuccess: () => toast("Draft created. Edit it under Waiting for approval."), onError: (e) => toast(err(e)) },
    );
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead><tr className="border-b border-line-2 text-left font-mono text-[0.68rem] tracking-[0.05em] text-subtle uppercase">
          <th className="py-2 pr-3 font-normal">Provision</th><th className="py-2 pr-3 font-normal">Reference</th><th className="py-2 pr-3 font-normal">Used for</th>
          <th className="py-2 pr-3 font-normal">Version</th><th className="py-2 pr-3 font-normal">From</th><th />
        </tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-b border-line-2 last:border-0">
              <td className="py-2.5 pr-3"><button type="button" className="text-left font-medium text-ink hover:underline" onClick={() => onOpen(r.key)}>{r.title}</button></td>
              <td className="py-2.5 pr-3 text-body">{r.framework} {r.ref}</td>
              <td className="py-2.5 pr-3 text-body">{APPLIES[r.applies]}</td>
              <td className="py-2.5 pr-3 tabular-nums text-body">v{r.version}</td>
              <td className="py-2.5 pr-3 text-body">{day(r.effectiveFrom)}</td>
              <td className="py-2.5 text-right">{canAmend && <Button size="sm" variant="outline" text="Amend" disabled={draft.isPending} onClick={() => amend(r)} />}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DraftCard({ r, current, canDecide }: { r: Rule; current: Rule | null; canDecide: boolean }) {
  const patch = usePatchRule(), decide = useDecideRule();
  const [f, setF] = useState({ title: r.title, ref: r.ref, summary: r.summary, effectiveFrom: r.effectiveFrom, params: JSON.stringify(r.params, null, 1) });
  const [confirm, setConfirm] = useState<"approve" | "reject" | null>(null);
  let params: Record<string, unknown> | null = null;
  try { const p = JSON.parse(f.params || "{}"); params = p && typeof p === "object" && !Array.isArray(p) ? p : null; } catch { params = null; }
  const dirty = f.title !== r.title || f.ref !== r.ref || f.summary !== r.summary || f.effectiveFrom !== r.effectiveFrom || JSON.stringify(params) !== JSON.stringify(r.params);
  const save = () => patch.mutateAsync({ id: r.id, patch: { title: f.title, ref: f.ref, summary: f.summary, effectiveFrom: f.effectiveFrom, params: params ?? {} } });
  const run = async (approve: boolean) => {
    try {
      if (dirty) await save();
      await decide.mutateAsync({ id: r.id, approve });
      toast(approve ? `Approved. Applies from ${day(f.effectiveFrom)}.` : "Rejected.");
    } catch (e) { toast(err(e)); }
  };
  return (
    <article className="flex flex-col gap-3 border border-line-2 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <ToneBadge tone={r.change === "withdraw" ? "negative" : r.change === "amend" ? "warning" : "info"}>{CHANGE[r.change]}</ToneBadge>
        <span className="font-mono text-xs text-subtle">{r.key} · v{r.version} · {APPLIES[r.applies]}</span>
        <span className="ml-auto text-xs text-subtle">From {r.uploadId ? <button type="button" className="underline" onClick={() => openFile(r.uploadId!)}>{r.source}</button> : r.source}{r.page ? `, page ${r.page}` : ""}</span>
      </div>
      {r.quote && <blockquote className="border-l-2 border-line-blue pl-3 text-sm text-body italic">“{r.quote}”</blockquote>}
      <div className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
        <Field label="Provision"><Input value={f.title} maxLength={200} onChange={(e) => setF({ ...f, title: e.target.value })} disabled={!canDecide} /></Field>
        <Field label="Paragraphs"><Input value={f.ref} maxLength={200} onChange={(e) => setF({ ...f, ref: e.target.value })} disabled={!canDecide} /></Field>
        <Field label="Takes effect"><DateField value={f.effectiveFrom} onValueChange={(v) => v && setF({ ...f, effectiveFrom: v })} disabled={!canDecide} /></Field>
      </div>
      <Field label="What a lessee now does (Komputy's words, not the standard's)"><Textarea value={f.summary} rows={4} maxLength={4000} onChange={(e) => setF({ ...f, summary: e.target.value })} disabled={!canDecide} /></Field>
      <Field label="Parameters the calculations read (JSON)">
        <Textarea value={f.params} rows={2} onChange={(e) => setF({ ...f, params: e.target.value })} disabled={!canDecide} className="font-mono text-xs" />
        {params === null && <span className="text-xs text-negative">Not valid JSON.</span>}
      </Field>
      {current && (
        <details className="text-sm text-body">
          <summary className="cursor-pointer text-subtle">Compare with v{current.version} in force</summary>
          <p className="mt-2">{current.summary}</p>
          <p className="mt-1 font-mono text-xs text-subtle">{JSON.stringify(current.params)}</p>
        </details>
      )}
      {canDecide && (
        <div className="flex flex-wrap gap-2">
          <Button text="Approve" disabled={params === null || !f.summary.trim()} loading={decide.isPending} onClick={() => setConfirm("approve")} />
          {dirty && <Button variant="secondary" text="Save edits" disabled={params === null} loading={patch.isPending} onClick={() => save().then(() => toast("Saved"), (e) => toast(err(e)))} />}
          <Button variant="danger-outline" text="Reject" onClick={() => setConfirm("reject")} />
        </div>
      )}
      <ConfirmModal
        open={!!confirm}
        onOpenChange={(o) => !o && setConfirm(null)}
        title={confirm === "approve" ? `Approve “${f.title}”?` : `Reject “${f.title}”?`}
        description={confirm === "approve" ? `From ${day(f.effectiveFrom)}, every workspace's calculations and checks follow this version. It is logged and can't be edited afterwards; a later change needs a new version.` : "The draft is kept in the history as rejected."}
        confirmText={confirm === "approve" ? "Approve" : "Reject"}
        variant={confirm === "reject" ? "danger" : "primary"}
        onConfirm={() => run(confirm === "approve")}
      />
    </article>
  );
}

function History({ rows }: { rows: Rule[] }) {
  const sorted = [...rows].sort((a, b) => b.version - a.version);
  return (
    <div className="flex flex-col gap-4 p-5">
      <Sheet.Title>{sorted[0]?.title}</Sheet.Title>
      <Sheet.Description>Every version of this provision, newest first.</Sheet.Description>
      {sorted.map((r) => (
        <section key={r.id} className="flex flex-col gap-1.5 border-t border-line-2 pt-3 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs">v{r.version}</span>
            <ToneBadge tone={r.status === "approved" ? "positive" : r.status === "draft" ? "info" : "neutral"}>{r.status === "approved" ? `From ${day(r.effectiveFrom)}` : r.status}</ToneBadge>
            <span className="text-xs text-subtle">{r.framework} {r.ref}</span>
          </div>
          <p className="text-body">{r.summary}</p>
          {Object.keys(r.params).length > 0 && <p className="font-mono text-xs text-subtle">{JSON.stringify(r.params)}</p>}
          <p className="text-xs text-subtle">Source: {r.source}</p>
        </section>
      ))}
    </div>
  );
}
