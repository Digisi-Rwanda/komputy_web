"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Circle,
  Download,
  FileSpreadsheet,
  Info,
  Loader2,
  RefreshCw,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Banner } from "@/components/blocks/dashboard/banner";
import { FileUpload } from "@/components/composed/file-upload";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup } from "@/components/ui/toggle-group";
import { LinkButton } from "@/components/komputy/ecl/link-button";
import {
  DesktopOnlyNote,
  WizardShell,
} from "@/components/komputy/ecl/wizard-shell";
import { PdMatrix } from "@/components/komputy/charts/pd-matrix";
import { REQUIREMENTS } from "@/data/wizard";
import { showCode } from "@/lib/code";
import { download, toCsv } from "@/lib/csv";
import { open as openLink } from "@/lib/ecl/reports";
import { useAcceptWarnings, useEclAccess, usePdPreview, useUpload, useValidate, useValidationJob } from "@/lib/ecl/runs";
import { templateDownload } from "@/lib/ecl/setup";
import type { EadPreview, Kind, LgdPreview } from "@/lib/ecl/types";
import { setFileUi as setFile, useDraft, type Criterion, type Dataset } from "@/lib/ecl/wizard";
import { cn } from "@/lib/utils";
import { ECL_REQUIRED, precheckXlsx } from "@/lib/xlsx-precheck";

const NAME: Record<Dataset, string> = { pd: "PD", lgd: "LGD", ead: "EAD" };
const NEXT: Record<Dataset, string> = { pd: "lgd", lgd: "ead", ead: "review" };
const PREV: Record<Dataset, string> = { pd: "setup", lgd: "pd", ead: "lgd" };
const STEP_N: Record<Dataset, number> = { pd: 2, lgd: 3, ead: 4 };
const ORDER: Dataset[] = ["pd", "lgd", "ead"];
const XLSX =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const ICON = {
  passed: [CheckCircle2, "text-content-success"],
  warning: [AlertTriangle, "text-content-warning"],
  error: [XCircle, "text-content-error"],
} as const;

function Requirements({ k }: { k: Dataset }) {
  const r = REQUIREMENTS[k];
  return (
    <section className="flex h-fit flex-col gap-4 rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5 p-5">
      <h2 className="text-sm font-medium text-content-emphasis">{r.title}</h2>
      <p className="text-sm text-content-subtle">{r.intro}</p>
      <ul className="flex flex-col gap-1.5">
        {r.columns.map((c) => (
          <li
            key={c}
            className="flex items-center gap-2 font-mono text-xs text-content-default"
          >
            <span aria-hidden className="size-1.5 rounded-full bg-brand-400" />
            {c}
          </li>
        ))}
      </ul>
      {r.aliases && <p className="text-xs text-content-subtle">{r.aliases}</p>}
      <div className="overflow-x-auto rounded-lg border border-border-subtle">
        <table className="w-full font-mono text-[11px]">
          <caption className="sr-only">Example row</caption>
          <tbody>
            {r.example.map((row, i) => (
              <tr
                key={i}
                className={
                  i ? "text-content-default" : "bg-bg-muted text-content-subtle"
                }
              >
                {row.map((c, j) => (
                  <td key={j} className="whitespace-nowrap px-2 py-1">
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button
        type="button"
        onClick={() => openLink(templateDownload(NAME[k])).catch((e: Error) => toast.error(e.message))}
        className="inline-flex items-center gap-1.5 text-sm text-brand-600 hover:underline"
      >
        <Download aria-hidden className="size-4" />
        Download {NAME[k]} template
      </button>
    </section>
  );
}

function CriterionRow({
  c,
  open,
  onToggle,
}: {
  c: Criterion;
  open: boolean;
  onToggle: () => void;
}) {
  const [I, cl] = ICON[c.status];
  const expandable = Boolean(c.explain || c.sample);
  return (
    <li>
      <button
        type="button"
        disabled={!expandable}
        aria-expanded={expandable ? open : undefined}
        onClick={onToggle}
        className="flex w-full flex-wrap items-center gap-3 px-5 py-3 text-left hover:bg-bg-muted/50 disabled:cursor-default disabled:hover:bg-transparent"
      >
        <I aria-hidden className={cn("size-4 shrink-0", cl)} />
        <span className="min-w-0 flex-1">
          <span className="block text-sm text-content-emphasis">
            <span className="mr-2 font-mono text-xs text-content-subtle">
              {showCode(c.id)}
            </span>
            {c.title}
          </span>
          {c.detail && (
            <span className="block text-xs text-content-subtle">
              {c.detail}
            </span>
          )}
        </span>
        <span className={cn("text-xs capitalize", cl)}>
          {c.status === "passed" ? "Passed" : c.status}
        </span>
        {c.affected && (
          <span className="w-28 text-right font-mono text-xs text-content-subtle">
            {c.affected}
          </span>
        )}
        {expandable && (
          <ChevronDown
            aria-hidden
            className={cn(
              "size-4 text-content-subtle transition-transform",
              open && "rotate-180",
            )}
          />
        )}
      </button>
      {open && expandable && (
        <div className="flex flex-col gap-3 px-5 pb-4 pl-12">
          {c.explain && (
            <p className="max-w-2xl text-sm text-content-default">
              {c.explain}
            </p>
          )}
          {c.sample && (
            <div className="overflow-x-auto rounded-lg border border-border-subtle">
              <table className="text-xs">
                <caption className="sr-only">Sample affected rows</caption>
                <tbody>
                  {c.sample.map((r, i) => (
                    <tr
                      key={i}
                      className={
                        i
                          ? "text-content-default"
                          : "bg-bg-muted text-content-subtle"
                      }
                    >
                      {r.map((v, j) => (
                        <td
                          key={j}
                          className="whitespace-nowrap px-3 py-1.5 font-mono"
                        >
                          {v}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {c.sample && (
            <Button
              size="sm"
              variant="secondary"
              className="w-fit"
              icon={<Download className="size-4" />}
              text="Download affected rows"
              onClick={() =>
                download(`${c.id}-affected-rows.csv`, toCsv(c.sample!))
              }
            />
          )}
        </div>
      )}
    </li>
  );
}

/** Steps 2 to 4: requirements, drop zone, upload, validation progress, report (criteria / preview), accept. */
export function DataStep({ k }: { k: Dataset }) {
  const d = useDraft(),
    f = d.files[k],
    router = useRouter(),
    req = REQUIREMENTS[k];
  const replaceRef = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState("criteria");
  const [filter, setFilter] = useState("auto");
  const [openRows, setOpenRows] = useState<string[]>([]);
  const [pending, setPending] = useState<File | null>(null);
  const runId = d.runId ?? "";
  const kind = NAME[k] as Kind;
  const upload = useUpload(runId);
  const validate = useValidate(runId);
  const acceptW = useAcceptWarnings(runId);
  const { canPrepare } = useEclAccess();
  // Live status: realtime invalidates the run; this polls the job itself in case the stream drops.
  const job = useValidationJob(d.runId, f.status === "validating" ? f.jobId : null);
  // the validation job result carries the matrices; otherwise read the stored ecl.pd_preview snapshot
  const pdPrev = usePdPreview(runId, k === "pd" && !f.result?.pd_preview?.segments.length);
  const pdSegments = f.result?.pd_preview?.segments ?? pdPrev.data?.payload?.segments ?? [];
  const later = ORDER.slice(ORDER.indexOf(k) + 1).filter(
    (x) => d.files[x].status === "accepted",
  );
  const q = `?run=${runId}`;

  const runValidation = () =>
    validate.mutate(kind, { onError: (e) => toast.error(e.message) });

  const start = async (file: File) => {
    if (!d.runId) {
      toast.error("Create the run first.");
      return;
    }
    setFile(k, { uploading: true, name: file.name, size: file.size, progress: 0, ack: false, comment: "" });
    setFilter("auto");
    setOpenRows([]);
    try {
      // Completing the upload queues validation; the API also resets the later steps' acceptance.
      await upload.mutateAsync({ kind, file, onProgress: (p) => setFile(k, { progress: Math.round(p * 100) }) });
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setFile(k, { uploading: false });
    }
  };
  const proceed = (file: File) =>
    later.length ? setPending(file) : void start(file);
  // Real files get a browser pre-check first (type, macros, size, header columns); the example file skips it.
  const choose = async (file: File) => {
    const id = toast.loading(`Checking ${file.name}...`);
    try {
      const r = await precheckXlsx(file, ECL_REQUIRED[k]);
      if (!r.ok) {
        toast.error(`${file.name} can't be used`, {
          id,
          description: r.errors.slice(0, 3).join(" "),
          duration: 10_000,
        });
        return;
      }
      toast.success(`${file.name} looks right`, {
        id,
        description: `${r.sheets.filter((s) => s.headers.length).length} sheet(s) with the expected columns. Full validation runs next.`,
      });
    } catch {
      toast.dismiss(id); /* unreadable in this browser: let validation decide */
    }
    proceed(file);
  };

  const crit: Criterion[] = f.criteria ?? [];
  const n = {
    passed: crit.filter((c) => c.status === "passed").length,
    warning: crit.filter((c) => c.status === "warning").length,
    error: crit.filter((c) => c.status === "error").length,
  };
  const view =
    filter === "auto"
      ? n.error
        ? "error"
        : n.warning
          ? "warning"
          : "all"
      : filter;
  const list = view === "all" ? crit : crit.filter((c) => c.status === view);
  const accepting = acceptW.isPending;
  const accept = async () => {
    try {
      if (f.outcome === "warnings") await acceptW.mutateAsync({ kind, comment: f.comment?.trim() || undefined });
    } catch (e) {
      toast.error((e as Error).message);
      return;
    }
    toast.success(`${NAME[k]} data accepted`);
    router.push(`/ecl/runs/new/${NEXT[k]}${q}`);
  };

  const back = (
    <LinkButton
      href={`/ecl/runs/new/${PREV[k]}${q}`}
      variant="outline"
      icon={<ArrowLeft aria-hidden />}
    >
      Back
    </LinkButton>
  );
  const btn = "w-fit";
  const footer =
    f.status === "accepted" ? (
      <>
        {back}
        <LinkButton
          href={`/ecl/runs/new/${NEXT[k]}${q}`}
          variant="brand"
          right={<ArrowRight aria-hidden />}
        >
          Continue
        </LinkButton>
      </>
    ) : f.status === "report" ? (
      n.error ? (
        <>
          <Button
            variant="secondary"
            size="sm"
            className={btn}
            icon={<RefreshCw className="size-4" />}
            text="Upload corrected file"
            onClick={() => replaceRef.current?.click()}
          />
          <Button
            variant="brand"
            size="sm"
            className={btn}
            text={`Accept ${NAME[k]} and continue`}
            disabledTooltip={`Fix ${n.error} errors to continue`}
          />
        </>
      ) : (
        <Button
          variant="brand"
          size="sm"
          className={btn}
          loading={accepting}
          disabledTooltip={
            !canPrepare
              ? "You need the ECL analyst role"
              : n.warning > 0 && !f.ack
                ? "Acknowledge the warnings first"
                : undefined
          }
          onClick={accept}
          right={<ArrowRight className="size-4" />}
          text={`Accept ${NAME[k]} and continue`}
        />
      )
    ) : f.status === "uploaded" ? (
      <>
        {back}
        <Button
          variant="brand"
          size="sm"
          className={btn}
          text={`Validate ${NAME[k]}`}
          loading={validate.isPending}
          onClick={runValidation}
        />
      </>
    ) : (
      <>
        {back}
        <Button
          variant="brand"
          size="sm"
          className={btn}
          text={`Validate ${NAME[k]}`}
          disabledTooltip={
            f.status === "empty" ? "Upload a file first" : "Working on it"
          }
        />
      </>
    );

  return (
    <WizardShell
      step={STEP_N[k]}
      footer={footer}
      resetMarks={pending ? later.map((l) => STEP_N[l]) : []}
    >
      <DesktopOnlyNote />
      <input
        ref={replaceRef}
        type="file"
        accept=".xlsx"
        className="sr-only"
        tabIndex={-1}
        aria-label={`Replace ${NAME[k]} file`}
        onChange={(e) => {
          const x = e.target.files?.[0];
          if (x) void choose(x);
          e.target.value = "";
        }}
      />
      <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <Requirements k={k} />
        <div className="flex min-w-0 flex-col gap-5">
          {f.status === "empty" ? (
            <>
              <FileUpload
                accept="documents"
                acceptedFileTypes={[XLSX]}
                maxFileSizeMB={50}
                accessibilityLabel={`Upload the ${NAME[k]} workbook`}
                icon={FileSpreadsheet}
                className="aspect-auto h-56"
                onChange={({ file }) => void choose(file)}
                onError={(m) => toast.error(m)}
                content={
                  <span className="flex flex-col gap-1">
                    <span className="font-medium text-content-emphasis">
                      Drop the {NAME[k]} workbook here
                    </span>
                    <span>
                      .xlsx only · up to 50 MB · several months in one or more
                      sheets · macros are rejected
                    </span>
                    <span className="text-xs text-content-muted">
                      Tip: {req.tip}
                    </span>
                  </span>
                }
              />
              <p className="text-xs text-content-subtle">
                No file handy? Download the template on the left, or{" "}
                <Link
                  href="/ecl/sample?run=1"
                  className="text-brand-600 hover:underline"
                >
                  try the sample run
                </Link>
                .
              </p>
            </>
          ) : (
            <section className="flex flex-wrap items-center gap-4 rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5 p-4">
              <span className="inline-flex size-10 items-center justify-center rounded-full bg-bg-success text-content-success">
                <FileSpreadsheet className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-content-emphasis">
                  {f.name}
                </p>
                {f.status === "uploading" ? (
                  <div className="mt-2" aria-label={`Uploading ${f.name}`}>
                    <ProgressBar value={f.progress ?? 0} />
                  </div>
                ) : (
                  <p className="font-mono text-xs text-content-subtle">
                    {f.sizeMb} MB
                    {f.rows ? ` · ${f.rows.toLocaleString("en-US")} rows` : ""}
                    {f.sha
                      ? ` · SHA ${f.sha.slice(0, 4)}...${f.sha.slice(-3)}`
                      : ""}
                  </p>
                )}
              </div>
              {f.status !== "uploading" && f.status !== "validating" && (
                <Button
                  size="sm"
                  variant="outline"
                  className="w-fit"
                  icon={<RotateCcw className="size-4" />}
                  text="Replace"
                  onClick={() => replaceRef.current?.click()}
                />
              )}
            </section>
          )}

          {f.status === "uploaded" && (
            <Banner
              variant={f.error ? "error" : "info"}
              title={f.error ?? `${f.name} is uploaded. Validate it to see the checks.`}
              action={
                <Button
                  size="sm"
                  variant="brand"
                  className="w-fit"
                  text={f.error ? "Validate again" : "Validate now"}
                  loading={validate.isPending}
          onClick={runValidation}
                />
              }
            />
          )}
          {f.status === "validating" && (
            <section
              aria-live="polite"
              className="flex flex-col gap-3 rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5 p-5"
            >
              <p className="text-sm font-medium text-content-emphasis">
                Validating {NAME[k]} data
              </p>
              {(["queued", "running"] as const).map((st, i) => {
                const now = job.data?.status === "running" ? 1 : 0;
                return (
                  <p key={st} className="flex items-center gap-3 text-sm">
                    {i < now ? (
                      <CheckCircle2 className="size-4 text-content-success" />
                    ) : i === now ? (
                      <Loader2 className="size-4 text-brand-600 motion-safe:animate-spin" />
                    ) : (
                      <Circle className="size-4 text-content-muted" />
                    )}
                    <span className={i <= now ? "text-content-default" : "text-content-subtle"}>
                      {st === "queued" ? "Waiting for a validation worker" : `Checking every ${NAME[k]} row against the engine criteria`}
                    </span>
                  </p>
                );
              })}
              <p className="flex items-center gap-2 text-xs text-content-subtle">
                <Info className="size-3.5" />
                You can leave this page. We&apos;ll keep validating and notify
                you when it finishes.
              </p>
            </section>
          )}

          {(f.status === "report" || f.status === "accepted") &&
            f.outcome &&
            !f.criteria && (
              <Banner
                variant={f.outcome === "failed" ? "error" : "info"}
                title={
                  f.status === "accepted"
                    ? `${NAME[k]} data accepted.`
                    : `${NAME[k]} was validated (${f.outcome}). Reopen the report to accept it.`
                }
                action={
                  f.status === "report" ? (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="w-fit"
                      text="Show the report"
                      loading={validate.isPending}
          onClick={runValidation}
                    />
                  ) : undefined
                }
              />
            )}
          {(f.status === "report" || f.status === "accepted") &&
            f.outcome &&
            f.criteria && (
              <>
                <div
                  className={cn(
                    "flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border px-5 py-4",
                    f.status === "accepted"
                      ? "border-content-success/25 bg-bg-success"
                      : n.error
                        ? "border-content-error/25 bg-bg-error"
                        : n.warning
                          ? "border-content-warning/25 bg-bg-warning"
                          : "border-content-success/25 bg-bg-success",
                  )}
                >
                  <p className="flex-1 text-sm font-medium text-content-emphasis">
                    {f.status === "accepted"
                      ? "Accepted"
                      : n.error
                        ? `Cannot continue: fix ${n.error} errors`
                        : n.warning
                          ? "Passed with warnings"
                          : "All checks passed"}
                  </p>
                  <ToneBadge tone="positive">{n.passed} passed</ToneBadge>
                  <ToneBadge tone="warning">{n.warning} warnings</ToneBadge>
                  <ToneBadge tone="negative">{n.error} errors</ToneBadge>
                </div>
                <ToggleGroup
                  className="w-fit"
                  selected={tab}
                  selectAction={setTab}
                  options={[
                    {
                      value: "criteria",
                      label: "Criteria",
                      badge: (
                        <span className="ml-1 text-xs text-content-subtle">
                          {crit.length}
                        </span>
                      ),
                    },
                    {
                      value: "preview",
                      label:
                        k === "pd"
                          ? "Data preview"
                          : k === "lgd"
                            ? "Allocation preview"
                            : "Treatment",
                    },
                  ]}
                />
                {tab === "criteria" && (
                  <>
                    <ToggleGroup
                      className="w-fit"
                      selected={view}
                      selectAction={setFilter}
                      options={[
                        { value: "all", label: `All ${crit.length}` },
                        ...(n.error
                          ? [{ value: "error", label: `Errors ${n.error}` }]
                          : []),
                        ...(n.warning
                          ? [
                              {
                                value: "warning",
                                label: `Warnings ${n.warning}`,
                              },
                            ]
                          : []),
                        { value: "passed", label: `Passed ${n.passed}` },
                      ]}
                    />
                    <ul className="divide-y divide-border-subtle rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5">
                      {list.map((c) => (
                        <CriterionRow
                          key={c.id + c.title}
                          c={c}
                          open={
                            openRows.includes(c.id) ||
                            (c.status !== "passed" &&
                              !openRows.includes(`-${c.id}`) &&
                              c === list[0])
                          }
                          onToggle={() =>
                            setOpenRows((o) =>
                              o.includes(c.id)
                                ? [...o.filter((x) => x !== c.id), `-${c.id}`]
                                : [...o.filter((x) => x !== `-${c.id}`), c.id],
                            )
                          }
                        />
                      ))}
                    </ul>
                    {n.error > 0 && (
                      <Banner
                        variant="info"
                        title="Fix the workbook and upload it again. Your settings and other steps are kept."
                      />
                    )}
                  </>
                )}
                {tab === "preview" &&
                  (k === "pd" && pdSegments.length ? (
                    <div className="grid gap-4 xl:grid-cols-2">
                      {pdSegments.map((sg) => (
                        <section key={sg.segment} className="flex flex-col gap-2 rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5 p-5">
                          <p className="text-sm font-medium text-content-emphasis">
                            {sg.segment}
                            <span className="ml-2 text-xs font-normal text-content-subtle">
                              cure rate {sg.stats.cure_rate.toFixed(4)} · {sg.stats.loans_observed.toLocaleString("en-US")} loans · {sg.stats.months_of_history} months
                            </span>
                          </p>
                          <PdMatrix caption={`PD transition matrix, ${sg.segment}`} rows={["S1", "S2", "S3"].slice(0, sg.matrix.length)} cols={sg.dest_labels} values={sg.matrix} />
                        </section>
                      ))}
                    </div>
                  ) : k === "pd" ? (
                    <div className="flex flex-wrap items-center gap-3">
                      <Banner variant="info" title={pdPrev.data?.status === "none" && pdPrev.request.isSuccess ? "Building the PD preview…" : "No PD preview yet for these files."} />
                      <Button size="sm" variant="secondary" className="w-fit" text="Build PD preview" loading={pdPrev.request.isPending || (pdPrev.request.isSuccess && pdPrev.data?.status === "none")} onClick={() => pdPrev.request.mutate(undefined, { onError: (e) => toast.error(e.message) })} />
                    </div>
                  ) : f.result?.preview ? (
                    <ValidationPreview k={k} p={f.result.preview} />
                  ) : (
                    <Banner variant="info" title="No preview for these files (validation blocked before the preview stage)." />
                  ))}
                {f.status === "report" && !n.error && n.warning > 0 && (
                  <section className="flex flex-col gap-3 rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5 p-5">
                    <div className="flex items-start gap-2">
                      <Checkbox
                        id={`ack-${k}`}
                        checked={Boolean(f.ack)}
                        onCheckedChange={(c) => setFile(k, { ack: c === true })}
                      />
                      <Label htmlFor={`ack-${k}`} className="font-normal">
                        I&apos;ve reviewed the {n.warning} warnings and
                        understand how they affect this run.
                      </Label>
                    </div>
                    <Textarea
                      aria-label="Comment for the audit log"
                      maxLength={500}
                      placeholder="Comment for the audit log (optional), for example: missing months are loans sold to Lakeshore MFI in July."
                      value={f.comment ?? ""}
                      onChange={(e) => setFile(k, { comment: e.target.value })}
                    />
                  </section>
                )}
              </>
            )}
        </div>
      </div>
      <Modal
        open={pending !== null}
        onOpenChange={(v) => !v && setPending(null)}
        title={`Replace ${NAME[k]} data?`}
      >
        <div className="flex flex-col gap-4 p-6">
          <div className="flex items-start gap-3">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-bg-warning text-content-warning">
              <AlertTriangle className="size-5" />
            </span>
            <div>
              <h2 className="text-base font-display font-medium tracking-[-0.01em] text-content-emphasis">
                Replace {NAME[k]} data?
              </h2>
              <p className="mt-1 text-sm text-content-subtle">
                You&apos;ve already accepted{" "}
                {later.map((l) => NAME[l]).join(" and ")}. Replacing the{" "}
                {NAME[k]} workbook means those steps must be validated again.
                Your files stay uploaded.
              </p>
            </div>
          </div>
          <ul className="flex flex-col gap-2 text-sm text-content-default">
            <li className="flex items-center gap-2">
              <RefreshCw className="size-4 text-content-subtle" />
              {NAME[k]} validation runs again
            </li>
            {later.map((l) => (
              <li key={l} className="flex items-center gap-2">
                <RotateCcw className="size-4 text-content-subtle" />
                {NAME[l]} acceptance is reset
              </li>
            ))}
            <li className="flex items-center gap-2">
              <Info className="size-4 text-content-subtle" />
              Comments stay in the audit log
            </li>
          </ul>
        </div>
        <div className="flex justify-end gap-2 border-t border-border-subtle bg-bg-muted px-6 py-4">
          <Button
            variant="secondary"
            size="sm"
            className="w-fit"
            text="Keep current file"
            onClick={() => setPending(null)}
          />
          <Button
            variant="brand"
            size="sm"
            className="w-fit"
            text={`Replace and reset ${later.length} ${later.length === 1 ? "step" : "steps"}`}
            onClick={() => {
              void start(pending!);
              setPending(null);
            }}
          />
        </div>
      </Modal>
    </WizardShell>
  );
}

const num = (v: number) => v.toLocaleString("en-US", { maximumFractionDigits: 2 });
const pct = (v: number) => `${(v * 100).toFixed(2)}%`;

function PreviewTable({ caption, head, rows }: { caption: string; head: string[]; rows: (string | number)[][] }) {
  return (
    <div className="overflow-x-auto rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5">
      <table className="w-full text-sm">
        <caption className="px-4 py-3 text-left text-sm font-medium text-content-emphasis">{caption}</caption>
        <thead><tr className="border-y border-border-subtle text-xs text-content-subtle">{head.map((h, i) => <th key={h} scope="col" className={cn("px-4 py-2 font-medium", i ? "text-right" : "text-left")}>{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-border-subtle">{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={cn("px-4 py-2 tabular-nums", j ? "text-right" : "text-left")}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

/** LGD allocation / EAD treatment preview from the validation job result (workers ecl/validate.py). */
function ValidationPreview({ k, p }: { k: Dataset; p: LgdPreview | EadPreview }) {
  const more = (shown: number, total: number) => total > shown && <p className="text-xs text-content-subtle">Showing {shown.toLocaleString("en-US")} of {total.toLocaleString("en-US")} loans. The validation report download has all of them.</p>;
  if (k === "lgd") {
    const l = p as LgdPreview;
    return (
      <div className="flex flex-col gap-4">
        {l.provisional && <Banner variant="info" title="Provisional: collateral parameters are incomplete, so these figures may change." />}
        <PreviewTable caption="Collateral parameters" head={["Collateral", "Haircut", "Years to realise", "Valid"]} rows={l.parameters.map((c) => [c.name, c.haircut == null ? "Not set" : pct(c.haircut), c.years ?? "Not set", c.valid ? "Yes" : "No"])} />
        <PreviewTable caption="Collateral allocation" head={["Loan", "Customer", "Outstanding", "Share", "Discounted collateral"]} rows={l.loans.map((x) => [x.loanId, x.customerId, num(x.outstanding), pct(x.proportion), num(x.discountedCollateral)])} />
        {more(l.loans.length, l.loanCount)}
      </div>
    );
  }
  const e = p as EadPreview;
  return (
    <div className="flex flex-col gap-4">
      <PreviewTable caption={`Stage summary${e.reportingDate ? ` at ${e.reportingDate}` : ""}`} head={["Stage", "Outstanding", "ECL", "Coverage"]} rows={e.stageSummary.map((x) => [x.key, num(x.outstanding), num(x.ecl), pct(x.coverage)])} />
      <PreviewTable caption="Treatment" head={["Loan", "Segment", "Stage", "Treatment", "Outstanding", "ECL"]} rows={e.loans.map((x) => [x.loanId, x.segment, x.stage, x.treatment, num(x.outstanding), `${num(x.totalEcl)}${x.capped ? " (capped)" : ""}`])} />
      {more(e.loans.length, e.loanCount)}
    </div>
  );
}
