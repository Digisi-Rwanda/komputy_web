"use client";
// New run wizard state: the run itself comes from the API (useRun); only pre-create settings and per-file UI bits
// (upload progress, warning acknowledgement, comment) live in this in-memory store.
import { useSyncExternalStore } from "react";
import { useRun } from "@/lib/ecl/runs";
import type {
  Criterion as ApiCriterion,
  Issue,
  Job,
  RunDetail,
  StageProgress,
  Upload,
  ValidationResult,
} from "@/lib/ecl/types";

export { STEPS, type Step } from "@/data/wizard-steps";
export type Dataset = "pd" | "lgd" | "ead";
export type Outcome = "passed" | "warnings" | "failed";
export interface Criterion {
  id: string;
  title: string;
  detail: string;
  status: "passed" | "warning" | "error";
  affected?: string;
  explain?: string;
  sample?: string[][];
}
export interface FileState {
  status:
    "empty" | "uploading" | "uploaded" | "validating" | "report" | "accepted";
  name?: string;
  sizeMb?: number;
  progress?: number;
  outcome?: Outcome;
  ack?: boolean;
  comment?: string;
  acceptedAt?: string;
  jobId?: string;
  criteria?: Criterion[];
  rows?: number | null;
  sha?: string;
  error?: string;
  uploadId?: string;
  result?: ValidationResult;
}
export type RunPhase =
  | "draft"
  | "computing"
  | "compute-failed"
  | "computed"
  | "submitted"
  | "returned"
  | "signed-off";
export interface Draft {
  id: string;
  name: string;
  reportingDate: string;
  currency: string;
  engine: string;
  description: string;
  files: Record<Dataset, FileState>;
  phase: RunPhase;
  sample: boolean;
  savedAt: number;
  runId?: string;
  failure: RunDetail["failure"];
  progress: Record<string, StageProgress> | null;
  warnings: string[];
  run?: RunDetail;
  loading: boolean;
  error: Error | null;
}
type FileUi = {
  uploading?: boolean;
  progress?: number;
  name?: string;
  size?: number;
  ack?: boolean;
  comment?: string;
};
type Local = {
  runId?: string;
  name: string;
  reportingDate: string;
  currency: string;
  description: string;
  files: Partial<Record<Dataset, FileUi>>;
};

const DS: Dataset[] = ["pd", "lgd", "ead"];
const lastMonthEnd = () => {
  const d = new Date();
  d.setDate(0);
  return d;
};
const fresh = (): Local => {
  const e = lastMonthEnd();
  // Reporting date blank = use the EAD file's most common Reporting Date.
  return {
    name: `${e.toLocaleString("en-GB", { month: "short" })} ${e.getFullYear()} month end`,
    reportingDate: "",
    currency: "USD",
    description: "",
    files: {},
  };
};

let state: Local = fresh();
const SERVER = fresh();
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
export function setLocal(patch: Partial<Local>) {
  state = { ...state, ...patch };
  emit();
}
export const setFileUi = (k: Dataset, patch: FileUi) =>
  setLocal({ files: { ...state.files, [k]: { ...state.files[k], ...patch } } });
/** Fresh wizard; `runId` reopens an existing run (its settings then come from the API). */
export const resetDraft = (runId?: string) => {
  state = { ...fresh(), runId };
  emit();
};
export const getLocal = () => state;
const useLocal = () =>
  useSyncExternalStore(
    (cb) => (subs.add(cb), () => subs.delete(cb)),
    () => state,
    () => SERVER,
  );

const STATUS: Record<ApiCriterion["outcome"], Criterion["status"]> = {
  pass: "passed",
  info: "passed",
  review: "warning",
  block: "error",
};
/** Engine validation result → the wizard's criteria list (issues explain the failing criteria of their category). */
export function toCriteria(
  r: ValidationResult | undefined,
): Criterion[] | undefined {
  if (!r?.criteria) return undefined;
  const issues: Issue[] = r.issues ?? [];
  return r.criteria.map((c) => {
    const status = STATUS[c.outcome] ?? "passed";
    const mine =
      status === "passed"
        ? []
        : issues.filter(
            (i) =>
              i.category === c.category &&
              (i.level === "block") === (status === "error"),
          );
    return {
      id: c.code,
      title: c.name,
      detail: c.rationale,
      status,
      ...(mine.length && {
        affected: `${mine.length} ${mine.length === 1 ? "issue" : "issues"}`,
        explain: mine
          .map((i) => `${i.title} (${i.location}). ${i.fix}`)
          .join(" "),
      }),
    };
  });
}
const OUTCOME: Record<string, Outcome> = {
  ok: "passed",
  warn: "warnings",
  blocking: "failed",
};
const PHASE: Record<string, RunPhase> = {
  computing: "computing",
  failed: "compute-failed",
  "needs-review": "submitted",
  returned: "returned",
  "signed-off": "signed-off",
  archived: "signed-off",
};

function fileState(
  k: Dataset,
  ui: FileUi | undefined,
  ups: Upload[],
  job: Job | undefined,
): FileState {
  const local = { ack: ui?.ack, comment: ui?.comment };
  if (ui?.uploading)
    return {
      ...local,
      status: "uploading",
      name: ui.name,
      sizeMb: +((ui.size ?? 0) / 1048576).toFixed(1),
      progress: ui.progress ?? 0,
    };
  const up = ups.at(-1); // PD may span several workbooks; the newest names the step
  if (!up) return { status: "empty" };
  const base: FileState = {
    ...local,
    status: "uploaded",
    name: ups.map((u) => u.filename).join(", "),
    sizeMb: +(ups.reduce((a, u) => a + u.size, 0) / 1048576).toFixed(1),
    rows: ups.some((u) => u.rows != null)
      ? ups.reduce((a, u) => a + (u.rows ?? 0), 0)
      : null,
    sha: up.sha256 || undefined,
    jobId: job?.jobId,
    uploadId: up.id,
  };
  if (job && (job.status === "queued" || job.status === "running"))
    return { ...base, status: "validating" };
  if (!up.status)
    return {
      ...base,
      error:
        job?.status === "error"
          ? (job.error?.detail ?? "Validation stopped. Validate again.")
          : undefined,
    };
  const accepted =
    up.status === "ok" ||
    (up.status === "warn" &&
      ups.every((u) => u.status !== "warn" || u.warningsAccepted));
  return {
    ...base,
    status: accepted ? "accepted" : "report",
    outcome: OUTCOME[up.status] ?? "passed",
    criteria: toCriteria(job?.result),
    result: job?.result,
    acceptedAt: accepted ? up.at : undefined,
  };
}

/** The wizard's view of the current run: server truth plus local UI state. */
export function useDraft(): Draft {
  const l = useLocal();
  const q = useRun(l.runId);
  const r = q.data;
  const files = Object.fromEntries(
    DS.map((k) => [
      k,
      fileState(
        k,
        l.files[k],
        r?.inputs.filter((u) => u.kind === k.toUpperCase()) ?? [],
        r?.validation.find((j) => j.scope === k),
      ),
    ]),
  ) as Record<Dataset, FileState>;
  return {
    id: r?.ref ?? "New run",
    name: r?.name ?? l.name,
    reportingDate: r ? r.reportingDate : l.reportingDate,
    currency: r?.currency ?? l.currency,
    engine: r?.engine ?? "Workspace default",
    description: l.description,
    files,
    phase: (r && PHASE[r.status]) ?? "draft",
    sample: !!r?.sample,
    savedAt: r ? Date.parse(r.updatedAt) : 0,
    runId: l.runId,
    failure: r?.failure ?? null,
    progress: r?.progress ?? null,
    warnings: r?.warnings ?? [],
    run: r,
    loading: !!l.runId && q.isPending,
    error: q.error,
  };
}

/** Furthest step the user may open: each data step needs the previous one accepted (gate rule). */
export function maxStep(d: Draft): number {
  if (d.files.pd.status !== "accepted") return 1;
  if (d.files.lgd.status !== "accepted") return 2;
  if (d.files.ead.status !== "accepted") return 3;
  if (d.phase === "draft") return 4;
  if (d.phase === "computing" || d.phase === "compute-failed") return 5;
  return 6;
}
