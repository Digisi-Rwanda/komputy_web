"use client";
// Shared by the PD, LGD and EAD steps: the file sheet (template, dropzone, uploads, files), the job status while the
// engine checks the files, the grouped checks list and the accept-warnings box.
import { useEffect, useState } from "react";
import { AlertCircle, BookOpen, Check, Download, RotateCw } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/app/atoms/Button";
import { Input } from "@/components/app/atoms/Field";
import { Spinner } from "@/components/app/atoms/Spinner";
import { DatasetHeader } from "@/components/app/molecules/Steppers";
import { Dropzone, FileRow } from "@/components/app/molecules/Upload";
import { AcceptBox, CheckRow } from "@/components/app/molecules/Checks";
import { Popover } from "@/components/app/molecules/Overlays";
import { toast } from "@/components/app/molecules/Toast";
import { useSession } from "@/lib/auth/session";
import { ECL_REQUIRED } from "@/lib/xlsx-precheck";
import {
  downloadInput,
  downloadTemplate,
  useAcceptWarnings,
  useAutoValidate,
  useRemoveUpload,
  useUploads,
  useValidationJob,
} from "@/lib/hooks/ecl-wizard";
import type { CheckV, DatasetV, Kind } from "@/lib/app/adapters/wizard";
import { stamp } from "@/lib/app/adapters/wizard";
import { Group } from "./parts";
import { Section } from "./wizard";

const mono = "font-mono text-[0.68rem] tracking-[0.05em] text-body uppercase";
const TITLE: Record<Kind, string> = { PD: "Probability of Default", LGD: "Loss Given Default", EAD: "Exposure at Default" };
const SUB: Record<Kind, string> = {
  PD: "Monthly loan listings. Several files are combined into one history.",
  LGD: "Collateral register with customer linkage. One file per run; a new one replaces it.",
  EAD: "Loan exposures at the reporting date, one row per loan. One file per run; a new one replaces it.",
};

/** Upload state for one dataset (pending uploads + auto re-validate when files changed after the last job). */
export function useDataset(runId: string | null, ds: DatasetV | undefined, kind: Kind) {
  const up = useUploads(runId, kind);
  const sig = ds?.files.map((f) => f.id).join() ?? "";
  const validate = useAutoValidate(runId, kind, ds?.phase ?? "empty", up.active, sig);
  return { up, validate };
}

/** P13 header + files: template / column guide, dropzone, in-flight uploads (progress, cancel), stored files (download, remove). */
export function DatasetFiles({ runId, ds, kind, up, editable }: { runId: string; ds: DatasetV; kind: Kind; up: ReturnType<typeof useUploads>; editable: boolean }) {
  const remove = useRemoveUpload(runId);
  const multi = kind === "PD";
  const cols = ECL_REQUIRED[kind.toLowerCase() as "pd"].map((alts) => alts[0]);
  const total = ds.files.reduce((a, f) => a + f.size, 0);
  const errors = up.pending.filter((p) => p.state === "error");
  return (
    <Section>
      <div className="border-b border-line bg-fill/60 px-4 py-3">
        <DatasetHeader
          code={kind}
          title={TITLE[kind]}
          tag={multi ? "Multi-file" : undefined}
          sub={SUB[kind]}
          action={
            <>
              <Button onClick={() => downloadTemplate(kind)}>
                <Download strokeWidth={1.5} className="size-4" /> Template
              </Button>
              <Popover
                align="end"
                trigger={
                  <Button>
                    <BookOpen strokeWidth={1.5} className="size-4" /> Column guide
                  </Button>
                }
              >
                <div className="w-72 p-3 font-ui text-sm text-ink">
                  <p className={mono}>Required header columns</p>
                  <ul className="mt-2 grid gap-1">
                    {cols.map((c) => (
                      <li key={c} className="flex gap-2"><span aria-hidden className="mt-1.5 size-1.5 shrink-0 bg-blue" />{c}</li>
                    ))}
                  </ul>
                  <p className="mt-2 text-xs text-body">Headers are matched without case or spacing. The engine checks the rest.</p>
                </div>
              </Popover>
            </>
          }
        />
      </div>
      <div className="p-4">
        {editable && (
          <Dropzone
            compact={ds.files.length > 0}
            multiple={multi}
            accept=".xlsx"
            label={ds.files.length ? (multi ? "Drop to add files" : "Drop to replace") : undefined}
            hint={multi ? "Up to 10 files · 50 MB each · .xlsx" : "One file · 50 MB · .xlsx"}
            onFiles={(fs) => void up.add(multi ? fs.slice(0, 10) : fs.slice(0, 1))}
          />
        )}
        {(ds.files.length > 0 || up.pending.length > 0) && (
          <div className="mt-3 border border-line border-b-0">
            {ds.files.map((f) => (
              <FileRow
                key={f.id}
                name={f.name}
                meta={`${f.meta} · sha256 ${f.hash} · ${stamp(f.at)}`}
                state="ready"
                onDownload={() => downloadInput(runId, f.id)}
                onRemove={
                  editable
                    ? () => remove.mutate(f.id, { onSuccess: () => toast(`${f.name} removed`), onError: (e) => toast(e.message) })
                    : undefined
                }
              />
            ))}
            {up.pending.map((p) => (
              <FileRow
                key={p.key}
                name={p.name}
                meta={p.state === "error" ? p.error : `${(p.size / 1048576).toFixed(1)} MB`}
                state={p.state}
                progress={p.progress}
                onRemove={() => up.cancel(p.key)}
              />
            ))}
            {multi && ds.files.length > 1 && (
              <p className="border-b border-line px-4 py-2.5 font-mono text-[0.7rem] tracking-[0.05em] text-body uppercase tabular-nums">
                {ds.files.length} files · {(total / 1048576).toFixed(1)} MB · combined into one history
              </p>
            )}
          </div>
        )}
        {errors.length > 0 && (
          <ul role="alert" className="mt-3 grid gap-1 border border-s3/30 bg-s3-wash px-4 py-3 font-ui text-sm text-ink">
            {errors.map((e) => (
              <li key={e.key} className="break-words"><b className="font-medium">{e.name}</b> can&apos;t be used: {e.error}</li>
            ))}
          </ul>
        )}
      </div>
    </Section>
  );
}

function useElapsed(on: boolean) {
  const [s, setS] = useState(0);
  useEffect(() => {
    if (!on) return;
    const t0 = Date.now();
    const id = setInterval(() => setS(Math.floor((Date.now() - t0) / 1000)), 1000);
    return () => (clearInterval(id), setS(0));
  }, [on]);
  return s;
}

/** Everything before results: no file yet, uploading, the engine checking (queued/running), stale, or the job failed. */
export function DatasetStatus({ runId, ds, kind, uploading, validate }: { runId: string; ds: DatasetV; kind: Kind; uploading: boolean; validate: ReturnType<typeof useAutoValidate> }) {
  const checking = ds.phase === "validating" || validate.isPending;
  // Poll the job (2.5s) rather than the heavy run detail; it refreshes the run when the job settles. SSE also does.
  useValidationJob(runId, ds.jobId, ds.phase === "validating");
  const secs = useElapsed(checking);
  if (ds.phase === "empty" && !uploading)
    return (
      <Section className="p-8 text-center font-ui text-sm text-body">
        No {kind} file yet. Drop it above: it is checked in your browser, uploaded, then validated by the engine.
      </Section>
    );
  if (ds.phase === "error")
    return (
      <Section className="flex flex-wrap items-center gap-4 border-s3/40 px-6 py-5">
        <AlertCircle aria-hidden strokeWidth={1.5} className="size-6 text-bad" />
        <div className="min-w-0 flex-1">
          <h2 className="font-ui text-lg font-medium text-ink">Validation stopped</h2>
          <p className="mt-0.5 font-ui text-sm break-words text-body">{ds.error}</p>
        </div>
        <Button variant="primary" loading={validate.isPending} onClick={() => validate.mutate(kind, { onError: (e) => toast(e.message) })}>
          <RotateCw strokeWidth={1.5} className="size-4" /> Validate again
        </Button>
      </Section>
    );
  const queued = ds.jobStatus === "queued";
  return (
    <Section className="px-6 py-5">
      <div className="flex gap-5">
        <Spinner className="size-9 gap-1 text-blue" label={uploading ? "Uploading" : "Checking files"} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-4">
            <div className="flex-1">
              <h2 className="font-ui text-lg font-medium text-ink" aria-live="polite">
                {uploading ? "Uploading…" : queued ? "Queued for the engine…" : `Checking ${ds.files.length > 1 ? `${ds.files.length} files` : "the file"}…`}
              </h2>
              <p className="mt-0.5 max-w-xl font-ui text-sm text-body">
                {uploading
                  ? "Checks start as soon as the upload completes."
                  : queued && secs > 20
                    ? "Waiting behind other validations or a computation in this workspace. It starts automatically; you can leave this page."
                    : "Reading every sheet, checking format and the business rules. Large files can take a minute; you can leave this page."}
              </p>
            </div>
            {checking && (
              <span className="font-mono text-sm text-ink tabular-nums" aria-label={`Elapsed ${secs} seconds`}>
                {String(Math.floor(secs / 60)).padStart(2, "0")}:{String(secs % 60).padStart(2, "0")}
              </span>
            )}
          </div>
          {ds.jobId && !uploading && <p className={cn(mono, "mt-3")}>Job <span className="normal-case">{ds.jobId}</span></p>}
        </div>
      </div>
    </Section>
  );
}

const GROUPS: [string, string][] = [["structural", "Format & completeness checks"], ["business", "Business & statistical checks"]];
/** Checks grouped like the design: failing groups open, all-passed groups collapsed; info criteria become notes. */
export function ChecksList({ checks, action }: { checks: CheckV[]; action?: (c: CheckV) => React.ReactNode }) {
  const notes = checks.filter((c) => c.info);
  const groups = GROUPS.map(([k, title]) => [title, checks.filter((c) => !c.info && (k === "business" ? c.category !== "structural" : c.category === k))] as const).filter(([, cs]) => cs.length);
  return (
    <div>
      {groups.map(([title, cs]) => {
        const r = cs.filter((c) => c.status === "review").length, b = cs.filter((c) => c.status === "block").length, p = cs.length - r - b;
        // failing checks first, so 30 passes don't bury the one to read
        const sorted = [...cs].sort((x, y) => "brp".indexOf(x.status[0]) - "brp".indexOf(y.status[0]));
        return (
          <Group
            key={title}
            title={title}
            sub={`${cs.length} checks · ${cs[0].code} - ${cs.at(-1)!.code}`}
            tone={b ? "red" : r ? "amber" : "green"}
            defaultOpen={!!(b || r)}
            chip={b || r ? `${p} passed${r ? ` · ${r} to review` : ""}${b ? ` · ${b} blocking` : ""}` : <>All passed <Check strokeWidth={2.5} className="size-3" /></>}
          >
            <div className="px-4">
              {sorted.map((c) => (
                <CheckRow key={c.code} code={c.code} title={c.title} body={c.body} status={c.status} action={action?.(c)} />
              ))}
            </div>
          </Group>
        );
      })}
      {notes.length > 0 && (
        <ul className="m-4 mb-0 grid gap-2 border border-line-blue bg-wash px-4 py-3.5 font-ui text-sm text-ink">
          {notes.map((n) => (
            <li key={n.code} className="flex gap-3">
              <span aria-hidden className="mt-1.5 size-2 shrink-0 bg-blue" />
              <span className="min-w-0 break-words"><b className="font-medium">{n.code} · {n.title}</b> · {n.body}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** "I have reviewed…": posts accept-warnings with an optional comment (audit trail). Accepted state comes from the server. */
export function AcceptWarnings({ runId, ds, kind }: { runId: string; ds: DatasetV; kind: Kind }) {
  const accept = useAcceptWarnings(runId);
  const { user } = useSession();
  const [comment, setComment] = useState("");
  const accepted = ds.phase === "accepted";
  const n = ds.counts.review;
  if (!n) return null;
  return (
    <AcceptBox
      checked={accepted || accept.isPending}
      onChange={(v) => v && !accepted && accept.mutate({ kind, comment: comment.trim() || undefined }, { onError: (e) => toast(e.message) })}
      label={`I have reviewed the ${kind} checks and accept these actions`}
      footnote={accepted ? `Accepted${user.name ? ` by ${user.name}` : ""} · recorded in the audit trail` : "Saving…"}
    >
      <p>
        {n} {kind} check{n > 1 ? "s" : ""} to review. Affected rows are excluded or adjusted exactly as described and written to the Exception Report.
      </p>
      {!accepted && (
        <Input
          aria-label="Comment for the audit trail (optional)"
          placeholder="Comment for the audit trail (optional)"
          maxLength={2000}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="mt-2 max-w-xl"
        />
      )}
    </AcceptBox>
  );
}

/** Why Continue is blocked, per phase. */
export const blockedReason = (ds: DatasetV, kind: Kind, uploading: boolean): string | false =>
  uploading ? "Wait for the upload to finish."
  : ds.phase === "accepted" ? false
  : ds.phase === "empty" ? `Upload the ${kind} file to continue.`
  : ds.phase === "validating" || ds.phase === "unchecked" ? `Checking the ${kind} files… you can continue when the checks finish.`
  : ds.phase === "error" ? "Validation stopped. Validate again to continue."
  : ds.phase === "blocking" ? `${ds.counts.block} blocking check${ds.counts.block > 1 ? "s" : ""} must be fixed before you can continue.`
  : `Tick 'I have reviewed' to accept the ${kind} review items.`;

