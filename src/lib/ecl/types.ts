// API shapes for /api/ecl (backend modules/ecl/**/*.dto.ts). Every amount and rate is a decimal string.
import type { RunStatus, Stage } from "@/types/domain";

export type Dec = string;
export type Kind = "PD" | "LGD" | "EAD";
export type StageOut = {
  stage: Stage;
  ecl: Dec;
  exposure: Dec;
  share: Dec;
  loans: number;
};
export type StageProgress = {
  status: "pending" | "running" | "complete" | "failed" | string;
  pct?: number;
};

export interface EclRun {
  id: string;
  ref: string;
  name: string;
  reportingDate: string;
  status: RunStatus;
  dbStatus: string;
  engine: string;
  currency: string;
  totalEcl: Dec | null;
  exposure: Dec | null;
  coverage: Dec | null;
  deltaVsPrior: Dec | null;
  stages: StageOut[];
  loans: number;
  exceptions: number;
  checksPassed: number;
  checksTotal: number;
  createdBy: string;
  createdById: string;
  reviewer: string | null;
  reviewerId: string | null;
  signedOffAt: string | null;
  createdAt: string;
  updatedAt: string;
  step?: number;
  stepLabel?: string;
  failure: { stage: string | null; message: string; ref: string | null } | null;
  progress: Record<string, StageProgress> | null;
  locked: boolean;
  supersedes: string | null;
  sample: boolean;
  warnings: string[];
}

export interface Upload {
  id: string;
  kind: Kind;
  filename: string;
  size: number;
  sha256: string;
  rows: number | null;
  sheets: number | null;
  status: "ok" | "warn" | "blocking" | string | null;
  warningsAccepted: boolean;
  at: string;
  jobId: string | null;
}

export type Criterion = {
  id: string;
  code: string;
  name: string;
  category: string;
  outcome: "pass" | "review" | "block" | "info";
  rationale: string;
};
export type Issue = {
  id: string;
  level: "warn" | "block";
  title: string;
  location: string;
  fix: string;
  category?: string | null;
};
/** Worker validation result (workers ecl/schemas.py *ValidationResultOut). Preview stays loose: shapes differ per scope. */
export type ValidationResult = {
  status: "ok" | "warn" | "blocking";
  criteria: Criterion[];
  issues?: Issue[];
  pd_preview?: PdPreview;
  preview?: LgdPreview | EadPreview | null;
  engine_version?: string;
};
/** workers ecl/schemas.py LgdPreviewOut / EadPreviewOut (only the fields the wizard shows). */
export type LgdPreview = {
  provisional: boolean;
  parameters: { name: string; haircut: number | null; years: number | null; valid: boolean }[];
  loans: { loanId: string; customerId: string; outstanding: number; proportion: number; discountedCollateral: number }[];
  loanCount: number;
};
export type EadPreview = {
  reportingDate: string | null;
  loans: { loanId: string; segment: string; stage: string; treatment: string; outstanding: number; totalEcl: number; capped: boolean }[];
  loanCount: number;
  stageSummary: { key: string; outstanding: number; ecl: number; coverage: number }[];
};
export type PdPreview = {
  segments: {
    segment: string;
    matrix: number[][];
    dest_labels: string[];
    stats: {
      cure_rate: number;
      loans_observed: number;
      months_of_history: number;
    };
  }[];
};
export interface Job {
  jobId: string;
  runId: string;
  scope: "pd" | "lgd" | "ead";
  status: "queued" | "running" | "complete" | "error" | string;
  result?: ValidationResult;
  error?: { code?: string; detail?: string };
}

export type Reconciliation = {
  name: string;
  expected: number;
  actual: number;
  difference: number;
  passed: boolean;
  detail: string;
}[];
export interface RunDetail extends EclRun {
  inputs: Upload[];
  validation: Job[];
  reconciliation: Reconciliation | unknown;
  reportingPeriod: string | null;
  description: string | null;
  combinePdFiles: boolean;
}
export type RunList = {
  items: EclRun[];
  nextCursor: string | null;
  total: number;
  facets: { year: { value: string; n: number }[]; creator: { value: string; label: string; n: number }[]; status: { value: string; n: number }[] };
};
export type PdPreviewOut = { status: "none" | "ready"; engineVersion: string | null; createdAt: string | null; payload: PdPreview | null };
export type Quota = {
  state: string;
  used: number;
  limit: number | null;
  unit: string;
};

export type SegmentRow = {
  segment: string;
  loans: number;
  exposure: Dec;
  ecl: Dec;
  coverage: Dec | null;
  delta: Dec | null;
  stages: Dec[];
};
export type Summary = EclRun & {
  segments: SegmentRow[];
  reconciliation: unknown;
  priorRunId: string | null;
};
export type LoanRow = {
  id: string;
  customer: string;
  segment: string;
  stage: Stage;
  outstanding: Dec;
  ead: Dec;
  pd: Dec;
  lgd: Dec;
  ecl: Dec;
  capped: boolean;
};
export type LoanPage = { rows: LoanRow[]; next: string | null; total: number };
export interface LoanDetail {
  id: string;
  customer: string;
  segment: string;
  stage: Stage;
  reportingDate: string;
  outstanding: Dec;
  eclBeforeCap: Dec;
  ecl: Dec;
  capped: boolean;
  discountedCollateral: Dec;
  eir: Dec | null;
  treatment: string | null;
  pdRule: string | null;
  schedule: {
    month: string;
    sinceOrigination: number;
    balance: Dec;
    ead: Dec;
    pd: Dec;
    lgd: Dec;
    loss: Dec;
    discounted: Dec;
  }[];
}
export type ExceptionRow = {
  id: string;
  category: string;
  dataset: string;
  loan: string;
  customer: string;
  rule: string;
  detail: string;
  impact: string;
  value: string;
  amount: Dec;
};
export type ExceptionPage = {
  rows: ExceptionRow[];
  next: string | null;
  total: number;
  counts: Record<string, number>;
};
export interface Explorer {
  loans: number;
  ecl: Dec;
  exposure: Dec;
  cureRate: Dec | null;
  avgLgd: Dec | null;
  stages: { stage: Stage; ecl: Dec; exposure: Dec; share: Dec }[];
  sizes: { bucket: string; ecl: Dec }[];
  top: {
    id: string;
    customer: string;
    segment: string;
    stage: Stage;
    outstanding: Dec;
    ecl: Dec;
    capped: boolean;
  }[];
}
export type MovementStep = { label: string; value: Dec; kind?: "total" };
export type Comparison = {
  a: string;
  b: string;
  migration: number[][];
  movement: MovementStep[];
  segments: { segment: string; a: Dec; b: Dec; delta: Dec | null }[];
};
export type PdMatrix = {
  segment: string | null;
  segments: string[];
  month: number;
  rows: string[];
  cols: string[];
  values: Dec[][];
  cureRate: Dec | null;
};
export type TrendPoint = {
  runId: string;
  month: string;
  reportingDate: string;
  s1: Dec;
  s2: Dec;
  s3: Dec;
  total: Dec;
};
export type AuditRow = {
  at: string;
  actor: string;
  initials: string;
  action: string;
  object: string;
  service: string;
};
export type InputFile = {
  id: string;
  kind: Kind;
  filename: string;
  sha256: string;
  size: number;
  rows: number | null;
  sheets: number | null;
  status: string | null;
  warningsAccepted: boolean;
  at: string;
};
export type OutputFile = {
  id: string;
  kind: string;
  filename: string;
  sha256: string;
  size: number;
  at: string;
};
export interface Methodology {
  engine: string;
  releaseDate: string | null;
  reportingDate: string | null;
  currency: string;
  combinePdFiles: boolean;
  inputHashes: unknown;
  thresholds: { id: string; key: string; label: string; value: string }[];
  collateral: { name: string; haircut: Dec; timeToRealize: number }[];
  segments: string[];
  stages: { stage: number; horizon: string; pdRule: string }[];
}
export interface Dashboard {
  latest: EclRun | null;
  prior: EclRun | null;
  segments: SegmentRow[];
  trend: TrendPoint[];
  movement: MovementStep[];
  pdMatrix: PdMatrix | null;
  counts: { needsReview: number; failed: number; inProgress: number };
}
export interface Review {
  runId: string;
  state: string;
  lockedAt: string | null;
  signedOffAt: string | null;
  preparedBy: string;
  preparedById: string;
  reviewer: string | null;
  reviewerId: string | null;
  canSignOff: boolean;
  events: {
    id: string;
    action: string;
    comment: string | null;
    by: string;
    byId: string;
    initials: string;
    at: string;
  }[];
}
export type Reviewer = { id: string; name: string; initials: string };

export type SetupSegment = {
  id: string;
  name: string;
  code: string | null;
  active: boolean;
  runsCount: number;
  loans: number;
  source: "manual" | "data";
  createdAt: string;
  updated: string;
};
export type SetupCollateral = {
  id: string;
  name: string;
  haircut: Dec;
  timeToRealize: number;
  isActive: boolean;
  /** Collateral value of this type in the latest computed run; null if it wasn't in that run. */
  usedLastRun: Dec | null;
  createdAt: string;
  updated: string;
};
export type SetupThresholds = {
  values: Record<string, string>;
  defaults: Record<string, string>;
  rows: {
    id: string;
    key: string;
    label: string;
    description: string;
    unit: string;
    group: string;
    value: string;
    def: string;
  }[];
  updatedAt: string | null;
};
export type SetupTemplate = {
  id: string;
  kind: string;
  name: string;
  version: number;
  isDefault: boolean;
  hasFile: boolean;
  mapping: unknown;
  updatedAt: string;
};
export type Setup = {
  segments: SetupSegment[];
  collateral: SetupCollateral[];
  thresholds: SetupThresholds;
  templates: SetupTemplate[];
};
export type ExportRow = {
  id: string;
  name: string;
  purpose: string;
  by: string | null;
  at: string;
  status: "ready" | "pending";
  size: number | null;
};
export type Download = { url: string; expiresAt: string };
