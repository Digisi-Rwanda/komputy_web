"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Download, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Banner } from "@/components/blocks/dashboard/banner";
import { FileUpload } from "@/components/composed/file-upload";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Select } from "@/components/ui/select";
import { showCode } from "@/lib/code";
import { importErrors, importTemplate, useImport, useImportAction, useImportFields, useImports, useSetMapping, useSubmitImport, useUploadImport } from "@/lib/leases/imports";
import { age } from "@/lib/leases/inbox";
import { openUrl } from "@/lib/leases/reports";
import { reviewersOf, useLeasesSetup } from "@/lib/leases/setup";
import { cn } from "@/lib/utils";
import { precheckXlsx } from "@/lib/xlsx-precheck";
import { LinkButton, QueryState } from "./lease-ui";

const STEP: Record<string, number> = {
  uploading: 0,
  parsing: 0,
  uploaded: 1,
  mapping: 1,
  validating: 2,
  validated: 3,
  needs_fixing: 2,
  committing: 4,
  committed: 4,
  cancelled: 0,
};
const LABELS = ["Upload", "Map columns", "Validate", "Review", "Commit"];
const BUSY = new Set(["uploading", "parsing", "validating", "committing"]);
const tone = (s: string) =>
  s === "committed"
    ? "positive"
    : s === "needs_fixing" || s === "failed"
      ? "negative"
      : s === "cancelled"
        ? "neutral"
        : "info";

/** LC-02 imports: upload, map columns, validate, accept warnings, commit as drafts, submit for approval. */
export function Imports() {
  const listQ = useImports(), fieldsQ = useImportFields();
  const list = listQ.data ?? [];
  const FIELDS = (fieldsQ.data ?? []).map((f) => [f.key, f.label, f.required] as const);
  const [code, setCode] = useState<string | null>(null);
  const batchQ = useImport(code);
  const batch = code ? batchQ.data : undefined;
  const [map, setMap] = useState<Record<string, string>>({});
  const [pct, setPct] = useState<number | null>(null);
  const reviewers = reviewersOf(useLeasesSetup().data);
  const [approverId, setApproverId] = useState("");
  const approver = reviewers.find((m) => m.id === approverId) ?? reviewers[0];
  const uploadM = useUploadImport(), mappingM = useSetMapping(code ?? ""), action = useImportAction(code ?? ""), submitM = useSubmitImport(code ?? "");
  // Seed the editable mapping from the server's auto-map whenever a batch (re)enters mapping.
  useEffect(() => {
    if (batch) setMap(batch.mapping ?? {});
  }, [batch?.id, batch?.status]); // eslint-disable-line react-hooks/exhaustive-deps

  const missing = FIELDS.filter(([k, , req]) => req && !map[k]).map(
    ([, l]) => l,
  );
  const used = Object.values(map).filter(Boolean),
    dup = used.find((h, i) => used.indexOf(h) !== i);
  const rows = batch?.rows ?? [];
  const errors = rows.filter((r) => r.issues.some((i) => i.severity === "error")),
    warnings = rows.filter((r) => r.issues.length && !r.issues.some((i) => i.severity === "error"));
  const created = rows.filter((r) => r.outcome === "created").length,
    failed = rows.filter((r) => r.outcome === "failed").length;
  const run = (a: "accept-warnings" | "commit" | "retry" | "cancel", ok: string) =>
    action.mutate(a, { onSuccess: () => toast.success(ok), onError: (e) => toast.error(e.message) });

  const upload = async (f: File) => {
    if (!/\.(xlsx|csv)$/i.test(f.name)) {
      toast.error("Upload an .xlsx or .csv file.");
      return;
    }
    if (/\.xlsx$/i.test(f.name)) {
      // Cheap browser precheck so an unreadable workbook fails before the upload.
      const r = await precheckXlsx(f, FIELDS.filter(([, , req]) => req).map(([, l]) => [l]));
      if (!r.sheets.length && r.errors.length) return void toast.error(r.errors[0]);
    }
    setPct(0);
    uploadM.mutate(
      { file: f, onProgress: setPct },
      {
        onSuccess: (id) => {
          setCode(id);
          toast.success(`${f.name} uploaded`);
        },
        onError: (e) => toast.error(e.message),
        onSettled: () => setPct(null),
      },
    );
  };
  const reading = uploadM.isPending;

  if (code && !batch) return <QueryState q={batchQ}>{null}</QueryState>;
  if (!batch)
    return (
      <div className="flex flex-col gap-6">
        <FileUpload
          accept="any"
          maxFileSizeMB={20}
          loading={reading}
          className="h-40"
          accessibilityLabel="Upload a lease file"
          content={
            <span className="flex flex-col items-center gap-1 text-center">
              <span className="text-sm font-medium text-content-emphasis">
                Drop a lease file here
              </span>
              <span className="text-xs text-content-subtle">
                {pct != null ? `Uploading · ${Math.round(pct * 100)}%` : ".xlsx or .csv · up to 10,000 rows · 20 MB"}
              </span>
            </span>
          }
          onChange={({ file }) => void upload(file)}
          onError={(m) => toast.error(m)}
        />
        <button
          type="button"
          className="w-fit text-xs font-medium text-brand-700 hover:underline"
          onClick={() => openUrl(importTemplate()).catch((e: Error) => toast.error(e.message))}
        >
          Download import template
        </button>
        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-display font-medium tracking-[-0.01em] text-content-emphasis">
            Recent imports
          </h2>
          <ul className="divide-y divide-border-subtle rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5">
            {(listQ.isPending || listQ.isError) && (
              <li className="p-4"><QueryState q={listQ} className="h-16">{null}</QueryState></li>
            )}
            {list.map((i) => (
              <li
                key={i.id}
                className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm"
              >
                <span className="font-mono text-xs text-content-emphasis">
                  {showCode(i.id)}
                </span>
                <span className="flex-1 text-content-default">
                  {i.fileName}
                  {i.rowCount ? ` · ${i.rowCount} rows` : ""}
                </span>
                <ToneBadge tone={tone(i.status)}>
                  {i.status.replace("_", " ")}
                </ToneBadge>
                <span className="text-xs text-content-subtle">
                  {i.createdByName} · {age(i.createdAt)}
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  className="w-auto"
                  text="Open"
                  onClick={() => setCode(i.id)}
                />
              </li>
            ))}
            {listQ.isSuccess && !list.length && (
              <li className="px-4 py-6 text-center text-sm text-content-subtle">
                No imports yet.
              </li>
            )}
          </ul>
        </section>
      </div>
    );

  const s = batch.status,
    step = STEP[s] ?? 0;
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="outline"
          size="sm"
          className="w-auto"
          icon={<ArrowLeft className="size-4" />}
          text="All imports"
          onClick={() => setCode(null)}
        />
        <span className="font-mono text-xs text-content-emphasis">
          {showCode(batch.id)}
        </span>
        <span className="text-sm text-content-default">{batch.fileName}</span>
        <ToneBadge tone={tone(s)}>{s.replace("_", " ")}</ToneBadge>
      </div>
      <ol
        className="flex flex-wrap items-center gap-2"
        aria-label="Import progress"
      >
        {LABELS.map((l, i) => (
          <li
            key={l}
            className="flex items-center gap-2"
            aria-current={i === step ? "step" : undefined}
          >
            {i > 0 && (
              <span aria-hidden className="h-px w-6 bg-border-default" />
            )}
            <span
              className={cn(
                "inline-flex size-6 items-center justify-center rounded-full text-xs font-medium",
                i < step
                  ? "bg-brand-600 text-white"
                  : i === step
                    ? "border-2 border-brand-600 text-brand-700"
                    : "border border-border-default text-content-subtle",
              )}
            >
              {i + 1}
            </span>
            <span
              className={cn(
                "text-sm",
                i === step
                  ? "font-medium text-content-emphasis"
                  : "text-content-subtle",
              )}
            >
              {l}
            </span>
          </li>
        ))}
      </ol>

      {BUSY.has(s) && (
        <section
          aria-live="polite"
          className="flex flex-col gap-2 rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5 p-5"
        >
          <p className="text-sm text-content-emphasis">
            {s === "validating" ? "Validating rows" : s === "committing" ? "Creating leases" : "Reading the file"} ·{" "}
            {batch.progress}%
          </p>
          <ProgressBar
            value={batch.progress}
            max={100}
            className="h-2 [&>div]:bg-brand-600"
          />
          <p className="text-xs text-content-subtle">
            Runs in the background. You can leave this page.
          </p>
        </section>
      )}

      {(s === "uploaded" ||
        s === "mapping" ||
        s === "needs_fixing" ||
        s === "validated") && (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-display font-medium tracking-[-0.01em] text-content-emphasis">
            Map columns
          </h2>
          <div className="overflow-x-auto rounded-xl border border-border-subtle">
            <table className="w-full min-w-[560px] text-sm">
              <caption className="sr-only">Column mapping</caption>
              <thead className="bg-bg-muted">
                <tr>
                  {["Komputy field", "Your column"].map((h) => (
                    <th
                      key={h}
                      scope="col"
                      className="px-4 py-2 text-left text-xs font-medium text-content-subtle"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {FIELDS.map(([k, label, req]) => (
                  <tr key={k} className="border-t border-border-subtle">
                    <td className="px-4 py-2 text-content-emphasis">
                      {label}
                      {req && <span className="text-content-error"> *</span>}
                    </td>
                    <td className="px-4 py-2">
                      <Select
                        aria-label={`Column for ${label}`}
                        className="h-8 w-64"
                        value={map[k] ?? ""}
                        error={
                          map[k] && map[k] === dup ? "Mapped twice" : undefined
                        }
                        onChange={(e) =>
                          setMap((m) => ({ ...m, [k]: e.target.value }))
                        }
                      >
                        <option value="">Not in file</option>
                        {batch.headers.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </Select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {dup && (
            <p role="alert" className="text-sm text-content-error">
              Column &quot;{dup}&quot; is mapped twice.
            </p>
          )}
          {missing.length > 0 && (
            <p className="text-sm text-content-subtle">
              Required: {missing.join(", ")}
            </p>
          )}
          <Button
            className="w-fit"
            text="Save mapping and validate"
            disabledTooltip={
              missing.length
                ? "Map the required fields"
                : dup
                  ? "A column is mapped twice"
                  : undefined
            }
            loading={mappingM.isPending}
            onClick={() =>
              mappingM.mutate(map, { onSuccess: () => toast.success("Validation started"), onError: (e) => toast.error(e.message) })
            }
          />
        </section>
      )}

      {(s === "validated" || s === "needs_fixing") && (
        <section className="flex flex-col gap-3">
          <p className="flex flex-wrap gap-2">
            <ToneBadge tone="positive">
              {batch.rowCount - errors.length - warnings.length} valid
            </ToneBadge>
            <ToneBadge tone="warning">
              {warnings.length} with warnings
            </ToneBadge>
            <ToneBadge tone="negative">{errors.length} with errors</ToneBadge>
          </p>
          <ul className="max-h-80 divide-y divide-border-subtle overflow-auto rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5">
            {[...errors, ...warnings].map((r) => {
              const err = r.issues.some((i) => i.severity === "error");
              return (
                <li
                  key={r.row}
                  className="flex items-start gap-3 px-4 py-3 text-sm"
                >
                  {err ? (
                    <XCircle className="mt-0.5 size-4 shrink-0 text-content-error" />
                  ) : (
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-content-warning" />
                  )}
                  <span className="w-16 shrink-0 font-mono text-xs text-content-subtle">
                    Row {r.row}
                  </span>
                  <span className="flex-1 text-content-default">
                    {r.issues
                      .map(
                        (i) => `${i.column ? `${i.column}: ` : ""}${i.message}`,
                      )
                      .join(" · ")}
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              className="w-auto"
              icon={<Download className="size-4" />}
              text="Download issues (CSV)"
              onClick={() => openUrl(importErrors(batch.id)).catch((e: Error) => toast.error(e.message))}
            />
            {warnings.length > 0 && !batch.warningsAccepted && (
              <Button
                variant="secondary"
                className="w-auto"
                text="Accept warnings"
                loading={action.isPending}
                onClick={() => run("accept-warnings", "Warnings accepted")}
              />
            )}
            <Button
              className="w-auto"
              text={`Create ${batch.rowCount - errors.length} leases as drafts (skip ${errors.length})`}
              disabledTooltip={
                warnings.length > 0 && !batch.warningsAccepted
                  ? "Accept the warnings first"
                  : undefined
              }
              loading={action.isPending}
              onClick={() => run("commit", "Import started")}
            />
            <Button
              variant="outline"
              className="w-auto"
              text="Cancel import"
              onClick={() => run("cancel", "Import cancelled")}
            />
          </div>
        </section>
      )}

      {s === "cancelled" && (
        <Banner
          variant="neutral"
          title="This import was cancelled."
          description="Nothing was created. Upload the file again to start over."
        />
      )}

      {s === "committed" && (
        <section className="flex flex-col items-center gap-4 rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5 p-8 text-center">
          <CheckCircle2 className="size-12 text-content-success" />
          <p className="text-base font-semibold text-content-emphasis">
            {created} drafts created
            {failed ? ` · ${failed} failed` : ""}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {Boolean(failed) && (
              <Button
                variant="secondary"
                className="w-auto"
                text="Retry failed rows"
                loading={action.isPending}
                onClick={() => run("retry", "Retrying failed rows")}
              />
            )}
            {approver ? (
              <>
                <Select aria-label="Reviewer" className="h-9 w-48" value={approver.id} onChange={(e) => setApproverId(e.target.value)}>
                  {reviewers.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </Select>
                <Button
                  className="w-auto"
                  text="Submit all for approval"
                  loading={submitM.isPending}
                  onClick={() =>
                    submitM.mutate(approver.id, {
                      onSuccess: (r) => toast.success(`${r.submitted} submitted to ${approver.name}`),
                      onError: (e) => toast.error(e.message),
                    })
                  }
                />
              </>
            ) : (
              <Banner
                variant="warning"
                title="No reviewer available to approve these leases."
              />
            )}
            <LinkButton href="/leases/register" variant="outline">
              View in register
            </LinkButton>
          </div>
          <Link
            href="/leases/inbox"
            className="text-xs text-content-subtle hover:underline"
          >
            Track approvals in the Inbox
          </Link>
        </section>
      )}
    </div>
  );
}
