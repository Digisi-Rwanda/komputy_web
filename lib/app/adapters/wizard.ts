// New-run wizard: GET /api/ecl/runs/:id (RunDetail, ecl-runs.dto.ts) and the worker validation results it embeds
// (workers ecl/schemas.py {Pd,Lgd,Ead}ValidationResultOut) → the view types the wizard screens use.
// Pure: no React, no "@/" imports, so wizard.test.ts runs under node --experimental-strip-types.

/* ---------- DTOs ---------- */
export type Kind = "PD" | "LGD" | "EAD";
export type UploadDto = { id: string; kind: string; filename: string; size: number; sha256: string; rows: number | null; sheets: number | null; status: string | null; warningsAccepted: boolean; at: string; jobId: string | null };
export type CriterionDto = { id: string; code: string; name: string; category: string; outcome: "pass" | "review" | "block" | "info"; rationale: string };
export type IssueDto = { id: string; level: "warn" | "block"; title: string; location: string; fix: string; category?: string | null };
export type ExceptionDto = { category: string; dataset: string; loanId: string; customerId: string; field: string; value: string; issue: string; action: string };
export type PdSegmentDto = {
  segment: string; matrix: number[][]; amounts: string[][]; dest_labels: string[];
  stats: { cure_rate: number; loans_observed: number; months_of_history: number };
  proportions: number[][]; observed_3: string[][]; normalized: number[][];
  /** [starting stage][month - 1] = [Stage 1, Stage 2, Stage 3, marginal PD] */
  term_structure: number[][][];
};
export type PdLoanDto = { loan_id: string; segment: string; reporting_month: string; reporting_month_key: string; staging: number | string; next_staging: number | string; is_final_month: boolean };
export type PdPreviewDto = { loans: PdLoanDto[]; segments: PdSegmentDto[]; engine_version: string };
export type LgdLoanDto = { loanId: string; customerId: string; outstanding: number; totalCustomerExposure: number; proportion: number; collateralEir: number; collateral: Record<string, number[]>; discountedCollateral: number };
export type LgdPreviewDto = { provisional: boolean; parameters: { name: string; haircut: number | null; years: number | null; valid: boolean }[]; loans: LgdLoanDto[]; loanCount: number; exceptions: ExceptionDto[]; exceptionCount: number };
export type EadLoanDto = { loanId: string; customerId: string; segment: string; stage: string; treatment: string; outstanding: number; discountedCollateral: number; rows: number; eclBeforeCap: number; totalEcl: number; capped: boolean };
export type SummaryRowDto = { key: string; outstanding: number; ecl: number; coverage: number };
export type ReconDto = { name: string; expected: number; actual: number; difference: number; passed: boolean; detail: string };
export type EadPreviewDto = {
  reportingDate: string | null; reportingDateSource: "run" | "file"; loans: EadLoanDto[]; loanCount: number;
  rows: { columns: string[]; data: (number | string | null)[][] }; rowLoanCount: number;
  totals: { outstanding: number; ecl: number; eclBeforeCap: number; coverage: number; loans: number; excludedRows: number; cappedLoans: number };
  stageSummary: SummaryRowDto[]; segmentSummary: SummaryRowDto[]; reconciliation: ReconDto[];
  exceptions: ExceptionDto[]; exceptionCounts: Record<string, number>; excluded: { loanId: string; customerId: string; outstanding: number | null; reason: string }[];
};
export type ResultDto = { status: "ok" | "warn" | "blocking"; criteria: CriterionDto[]; issues?: IssueDto[]; pd_preview?: PdPreviewDto; preview?: LgdPreviewDto | EadPreviewDto | null; engine_version?: string };
export type JobDto = { jobId: string; runId: string; scope: string; status: string; result?: ResultDto; error?: { code?: string; detail?: string } };
export type FailureDto = { stage: string | null; message: string; ref: string | null; at?: string | null; affectedLoans?: number | null } | null;
export type StageProgressDto = { status: string; pct?: number };
export type WizardRunDto = {
  id: string; ref: string; name: string; reportingDate: string; status: string; dbStatus: string; engine: string; currency: string;
  totalEcl: string | null; exposure: string | null; coverage: string | null; loans: number; exceptions: number;
  createdBy: string; reviewer: string | null; createdAt: string; updatedAt: string; step?: number; stepLabel?: string;
  failure: FailureDto; progress: Record<string, StageProgressDto> | null; locked: boolean; sample: boolean; warnings: string[];
  inputs: UploadDto[]; validation: JobDto[]; reportingPeriod: string | null; description: string | null; combinePdFiles: boolean;
};
export type PdPreviewOutDto = { status: "none" | "ready"; engineVersion: string | null; createdAt: string | null; payload: PdPreviewDto | null };
export type QuotaDto = { state: string; used: number; limit: number | null; unit: string };

/* ---------- shared bits ---------- */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "2026-12-31" → "31 Dec 2026" (UTC, so no timezone drift). */
export const dayLabel = (iso: string | null | undefined) => {
  const m = iso?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${+m[3]} ${MONTHS[+m[2] - 1]} ${m[1]}` : "";
};
/** ISO timestamp → "3 DEC 2026 08:47" in Kigali time. */
export const stamp = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Africa/Kigali" }).replace(",", "").toUpperCase() : "";
export const sizeLabel = (b: number) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(0.1, Math.round(b / 102.4) / 10)} KB`);
export const shortHash = (h: string) => (h ? `${h.slice(0, 4)}…${h.slice(-4)}` : "pending");
/** Worker amounts are pre-formatted: "61.2M", "8.7K", "0.00", "1,234.50". */
export const parseAmount = (s: string) => {
  const m = String(s).replace(/,/g, "").match(/^(-?[\d.]+)\s*([KMB])?$/i);
  return m ? Number(m[1]) * ({ K: 1e3, M: 1e6, B: 1e9 }[(m[2] ?? "").toUpperCase() as "K"] ?? 1) : 0;
};

/* ---------- checks ---------- */
export type CheckStatus = "pass" | "review" | "block";
export type CheckV = { code: string; title: string; body: string; status: CheckStatus; category: string; info: boolean };
const OUTCOME: Record<string, CheckStatus> = { pass: "pass", info: "pass", review: "review", block: "block" };
/** Criteria → check rows; a failing criterion carries its category's issues (PD) as the explanation. */
export function toChecks(r: ResultDto | undefined): CheckV[] {
  const issues = r?.issues ?? [];
  return (r?.criteria ?? []).map((c) => {
    const status = OUTCOME[c.outcome] ?? "pass";
    const mine = status === "pass" ? [] : issues.filter((i) => i.category === c.category && (i.level === "block") === (status === "block"));
    return {
      code: c.code, title: c.name, status, category: c.category, info: c.outcome === "info",
      body: [c.rationale, ...mine.map((i) => `${i.title} (${i.location}). ${i.fix}`)].filter(Boolean).join(" "),
    };
  });
}
export const countChecks = (cs: CheckV[]) => ({
  passed: cs.filter((c) => c.status === "pass" && !c.info).length,
  review: cs.filter((c) => c.status === "review").length,
  block: cs.filter((c) => c.status === "block").length,
});

/* ---------- datasets ---------- */
/** empty → (uploading, local) → validating → unchecked (stale: validate again) | error (job failed) | blocking | review | accepted */
export type Phase = "empty" | "validating" | "unchecked" | "error" | "blocking" | "review" | "accepted";
export type FileV = { id: string; name: string; size: number; meta: string; hash: string; at: string; rows: number | null; status: string | null };
export type DatasetV = {
  kind: Kind; files: FileV[]; phase: Phase; jobId: string | null; jobStatus: string | null; error: string | null;
  checks: CheckV[]; counts: { passed: number; review: number; block: number }; rows: number | null; result: ResultDto | null;
};
export function toDataset(run: Pick<WizardRunDto, "inputs" | "validation">, kind: Kind): DatasetV {
  const ups = run.inputs.filter((u) => u.kind.toUpperCase() === kind);
  const job = run.validation.find((j) => j.scope.toUpperCase() === kind) ?? null;
  const files = ups.map((u): FileV => ({
    id: u.id, name: u.filename, size: u.size, hash: shortHash(u.sha256), at: u.at, rows: u.rows, status: u.status,
    meta: [sizeLabel(u.size), u.sheets != null && `${u.sheets} sheet${u.sheets === 1 ? "" : "s"}`, u.rows != null && `${u.rows.toLocaleString("en-US")} rows`].filter(Boolean).join(" · ").toUpperCase(),
  }));
  const busy = job?.status === "queued" || job?.status === "running";
  // A job result belongs to the current files only once every upload carries a status again (an upload resets them).
  const settled = ups.length > 0 && ups.every((u) => u.status);
  const result = !busy && settled && job?.status === "complete" ? (job.result ?? null) : null;
  const checks = toChecks(result ?? undefined);
  const statuses = ups.map((u) => u.status);
  const phase: Phase = !ups.length ? "empty" : busy ? "validating" : !settled ? (job?.status === "error" ? "error" : "unchecked")
    : statuses.includes("blocking") ? "blocking"
    : ups.some((u) => u.status === "warn" && !u.warningsAccepted) ? "review" : "accepted";
  return {
    kind, files, phase, jobId: job?.jobId ?? null, jobStatus: job?.status ?? null,
    error: phase === "error" ? (job?.error?.detail ?? "Validation stopped. Validate again.") : null,
    checks, counts: countChecks(checks), rows: ups.some((u) => u.rows != null) ? ups.reduce((a, u) => a + (u.rows ?? 0), 0) : null, result,
  };
}

/* ---------- run ---------- */
export type WizardV = {
  id: string; ref: string; name: string; description: string; date: string; currency: string; engine: string;
  status: string; dbStatus: string; editable: boolean; updatedAt: number; createdBy: string; reviewer: string | null; sample: boolean;
  pd: DatasetV; lgd: DatasetV; ead: DatasetV; ready: boolean; warnings: string[];
};
const EDITABLE = new Set(["draft", "validating", "ready", "failed"]);
export function toWizard(r: WizardRunDto): WizardV {
  const pd = toDataset(r, "PD"), lgd = toDataset(r, "LGD"), ead = toDataset(r, "EAD");
  return {
    id: r.id, ref: r.ref, name: r.name, description: r.description ?? "", date: r.reportingDate && /^\d{4}-/.test(r.reportingDate) ? r.reportingDate : "",
    currency: r.currency, engine: r.engine, status: r.status, dbStatus: r.dbStatus, editable: EDITABLE.has(r.status) && !r.locked,
    updatedAt: Date.parse(r.updatedAt), createdBy: r.createdBy, reviewer: r.reviewer, sample: r.sample,
    pd, lgd, ead, ready: [pd, lgd, ead].every((d) => d.phase === "accepted"), warnings: r.warnings ?? [],
  };
}

/* ---------- PD ---------- */
const stageOf = (v: number | string) => (/off/i.test(String(v)) ? "off" : String(v).replace(/\D/g, "") || String(v));
export type PdLoanV = { id: string; segment: string; month: string; from: string; to: string; outstanding?: number; flag?: string };
export type TermRowV = { segment: string; month: number; transition: string; s1: number; s2: number; s3: number; marginal: number; cure: number };
export type PdSegV = {
  segment: string; period: string;
  matrix: { cols: string[]; rows: { from: string; cells: [number, number, number][] }[]; cureRate: number; loansObserved: number; months: number };
  /** powers[month - 1][from][to], 3×3 */
  powers: number[][][]; cumulative: number[][]; termRows: TermRowV[]; loans: PdLoanV[]; loansTotal: number; cureReview: boolean;
};
export type PdV = { segments: PdSegV[]; period: string; engine: string; rows: number };
/** Cells are [percent 0-100, amount in millions, loans] like the design's matrix. */
export function toPd(p: PdPreviewDto | null | undefined, checks: CheckV[] = []): PdV | null {
  if (!p?.segments?.length) return null;
  const keys = [...new Set(p.loans.map((l) => l.reporting_month_key))].sort();
  const label = (k: string) => p.loans.find((l) => l.reporting_month_key === k)?.reporting_month ?? k;
  const period = keys.length ? `${label(keys[0])} - ${label(keys.at(-1)!)}` : "";
  const cureReview = checks.some((c) => /cure/i.test(c.title) && c.status !== "pass");
  const segments = p.segments.map((s): PdSegV => {
    const loans = p.loans.filter((l) => l.segment === s.segment);
    const count = (i: number, j: number) => loans.filter((l) => !l.is_final_month && stageOf(l.staging) === String(i + 1) && (j === 3 ? stageOf(l.next_staging) === "off" : stageOf(l.next_staging) === String(j + 1))).length;
    const powers = Array.from({ length: s.term_structure[0]?.length ?? 0 }, (_, m) => s.term_structure.map((t) => t[m].slice(0, 3)));
    return {
      segment: s.segment, period,
      matrix: {
        cols: s.dest_labels,
        rows: s.matrix.map((row, i) => ({ from: `Stage ${i + 1}`, cells: row.map((v, j): [number, number, number] => [v * 100, parseAmount(s.amounts[i]?.[j] ?? "0") / 1e6, count(i, j)]) })),
        cureRate: s.stats.cure_rate, loansObserved: s.stats.loans_observed, months: s.stats.months_of_history,
      },
      powers,
      cumulative: s.term_structure.map((t) => t.slice(0, 60).map((x) => x[2])),
      termRows: s.term_structure.flatMap((t, from) => t.map((x, m) => ({ segment: s.segment, month: m + 1, transition: `Stage ${from + 1}`, s1: x[0], s2: x[1], s3: x[2], marginal: x[3], cure: s.stats.cure_rate }))),
      loans: loans.map((l) => ({ id: l.loan_id, segment: l.segment, month: l.reporting_month, from: stageOf(l.staging), to: l.is_final_month ? "" : stageOf(l.next_staging) })),
      loansTotal: loans.length, cureReview,
    };
  });
  return { segments, period, engine: p.engine_version, rows: p.loans.length };
}

/* ---------- LGD ---------- */
export type Cover = "full" | "partial" | "none";
export type LgdLoanV = {
  id: string; customer: string; segment: string; outstanding: number; customerExposure: number; proportion: number; cover: Cover;
  collateralType: string | null; haircut: number; years: number; customerCollateral: number; allocated: number; afterHaircut: number;
  discountFactor: number; discountedRaw: number; discounted: number; coverage: number; eir: number;
  /** false: run computed before the per-collateral detail was stored (server LGD loan endpoint). */
  detailStored?: boolean;
};
export type LgdV = {
  provisional: boolean;
  collateral: { type: string; haircut: number | null; years: number | null; valid: boolean; loans: number; value: number }[];
  coverage: { pct: number; discounted: number; outstanding: number; split: { label: string; loans: number; amount: number; color: string }[] };
  loans: LgdLoanV[]; loanCount: number; split: [number, number, number]; customers: number;
  exceptions: { code: string; customer: string; loan: string; issue: string; action: string; field: string; value: string; dataset: string }[]; exceptionCount: number;
};
export function toLgdLoan(l: LgdLoanDto, params: LgdPreviewDto["parameters"], segment = ""): LgdLoanV {
  const types = Object.entries(l.collateral ?? {}).map(([t, [value = 0, allocated = 0, disc = 0]]) => ({ t, value, allocated, disc, p: params.find((x) => x.name === t) }));
  const main = types.filter((x) => x.value > 0).sort((a, b) => b.allocated - a.allocated)[0];
  const allocated = types.reduce((a, x) => a + x.allocated, 0);
  const afterHaircut = types.reduce((a, x) => a + x.allocated * (1 - (x.p?.haircut ?? 0)), 0);
  const discountedRaw = types.reduce((a, x) => a + x.disc, 0);
  const discounted = l.discountedCollateral;
  const coverage = l.outstanding > 0 ? Math.min(1, discounted / l.outstanding) : 0;
  return {
    id: l.loanId, customer: l.customerId, segment, outstanding: l.outstanding, customerExposure: l.totalCustomerExposure, proportion: l.proportion,
    cover: !main || discounted <= 0 ? "none" : coverage >= 0.9999 ? "full" : "partial",
    collateralType: main?.t ?? null, haircut: main?.p?.haircut ?? 0, years: main?.p?.years ?? 0,
    customerCollateral: types.reduce((a, x) => a + x.value, 0), allocated, afterHaircut,
    discountFactor: afterHaircut > 0 ? discountedRaw / afterHaircut : 1, discountedRaw, discounted, coverage, eir: l.collateralEir,
  };
}
/* Server LGD loan list/detail (N1, ecl-results.dto LgdLoanRow/LgdLoan); decimal strings. */
export type SrvLgdRowDto = { id: string; customer: string; segment: string; stage: number; outstanding: string; eir: string; discountedCollateral: string; coverage: string | null; band: Cover };
export type SrvLgdPageDto = { rows: SrvLgdRowDto[]; next: string | null; total: number; counts: { none: number; partial: number; full: number } };
export type SrvLgdCollateralDto = { type: string; value: string; allocated: string; haircut: string | null; years: string | null; factor: string; discounted: string };
export type SrvLgdLoanDto = SrvLgdRowDto & { reportingDate: string; customerExposure: string | null; proportion: string | null; lgw: string; detailStored: boolean; collateral: SrvLgdCollateralDto[] };
export function fromSrvLgd(l: SrvLgdRowDto | SrvLgdLoanDto): LgdLoanV {
  const d = "collateral" in l ? l : null;
  const cs = (d?.collateral ?? []).map((c) => ({ ...c, v: Number(c.value), a: Number(c.allocated), h: Number(c.haircut ?? 0), f: Number(c.factor), x: Number(c.discounted) }));
  const main = [...cs].sort((a, b) => b.a - a.a)[0];
  const allocated = cs.reduce((s, c) => s + c.a, 0), afterHaircut = cs.reduce((s, c) => s + c.a * (1 - c.h), 0);
  const outstanding = Number(l.outstanding), discounted = Number(l.discountedCollateral);
  return {
    id: l.id, customer: l.customer, segment: l.segment, outstanding, customerExposure: Number(d?.customerExposure ?? outstanding), proportion: Number(d?.proportion ?? 1),
    cover: l.band, collateralType: main?.type ?? null, haircut: main?.h ?? 0, years: Number(main?.years ?? 0),
    customerCollateral: cs.reduce((s, c) => s + c.v, 0), allocated, afterHaircut, discountFactor: main?.f ?? 1, discountedRaw: cs.reduce((s, c) => s + c.x, 0),
    discounted, coverage: Math.min(1, Number(l.coverage ?? 0)), eir: Number(l.eir), detailStored: d ? d.detailStored : undefined,
  };
}
const exc = (e: ExceptionDto) => ({ code: e.category, customer: e.customerId || "-", loan: e.loanId || "-", issue: e.issue, action: e.action, field: e.field, value: e.value, dataset: e.dataset });
export function toLgd(p: LgdPreviewDto | null | undefined, segments: Record<string, string> = {}): LgdV | null {
  if (!p) return null;
  const loans = p.loans.map((l) => toLgdLoan(l, p.parameters, segments[l.loanId]));
  const sum = (xs: LgdLoanV[], f: (l: LgdLoanV) => number) => xs.reduce((a, l) => a + f(l), 0);
  const by = (c: Cover) => loans.filter((l) => l.cover === c);
  const outstanding = sum(loans, (l) => l.outstanding), discounted = sum(loans, (l) => l.discounted);
  return {
    provisional: p.provisional,
    collateral: p.parameters.map((x) => ({
      type: x.name, haircut: x.haircut, years: x.years, valid: x.valid,
      loans: p.loans.filter((l) => (l.collateral?.[x.name]?.[0] ?? 0) > 0).length,
      value: p.loans.reduce((a, l) => a + (l.collateral?.[x.name]?.[1] ?? 0), 0),
    })),
    coverage: {
      pct: outstanding ? (discounted / outstanding) * 100 : 0, discounted, outstanding,
      split: [["Fully covered", "full", "s1"], ["Partially covered", "partial", "blue"], ["Unsecured", "none", "off"]].map(([label, c, color]) => ({ label, loans: by(c as Cover).length, amount: sum(by(c as Cover), (l) => l.outstanding), color })),
    },
    loans, loanCount: p.loanCount, split: [by("full").length, by("partial").length, by("none").length],
    customers: new Set(p.loans.map((l) => l.customerId)).size,
    exceptions: p.exceptions.map(exc), exceptionCount: p.exceptionCount,
  };
}

/* ---------- EAD ---------- */
export type MonthV = { m: number; date: string; opening: number; accrued: number; repayment: number; ead: number; mpd: number; cpd: number; lgd: number; loss: number; ecl: number };
export type EadLoanV = { id: string; customer: string; segment: string; stage: 1 | 2 | 3; treatment: string; outstanding: number; eir: number; ecl: number; eclBeforeCap: number; capped: boolean; rows: number };
export type EadV = {
  reportingDate: string | null; dateFromFile: boolean; loanCount: number;
  loans: EadLoanV[]; schedules: Record<string, MonthV[]>;
  totals: EadPreviewDto["totals"]; stageSummary: SummaryRowDto[];
  reconciliation: { title: string; rule: string; value: string; passed: boolean }[];
  exceptionGroups: { key: string; label: string; count: number; color: string }[]; exceptionsTotal: number;
  exceptionRows: { group: string; dataset: string; loan: string; customer: string; field: string; value: string; issue: string; action: string }[];
  capped: { loan: EadLoanV; before: number; removed: number }[];
};
const money = (v: number) => v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const COLORS = ["s2", "blue", "off", "off"];
/** Row-detail table (one row per loan-month) → each loan's forward rundown. `cpd` accumulates the marginal PDs. */
export function toSchedules(rows: EadPreviewDto["rows"] | undefined): Record<string, MonthV[]> {
  if (!rows?.columns?.length) return {};
  const ix = (c: string) => rows.columns.indexOf(c);
  const c = { id: ix("Loan ID"), date: ix("Snapshot Date"), eir: ix("EIR"), pay: ix("Monthly Instalment"), bal: ix("Balance After Repayment"), ead: ix("Balance After Missed Payment"), m: ix("Period to Be Discounted"), mpd: ix("Marginal PD"), lgd: ix("LGD"), loss: ix("Credit Loss"), ecl: ix("Discounted ECL"), out: ix("Outstanding Amount") };
  const n = (r: (number | string | null)[], i: number) => (i < 0 ? 0 : Number(r[i] ?? 0) || 0);
  const out: Record<string, MonthV[]> = {};
  for (const r of rows.data) {
    const id = String(r[c.id]);
    const list = (out[id] ??= []);
    const prev = list.at(-1);
    const opening = prev ? prev.ead : n(r, c.out);
    const mpd = n(r, c.mpd);
    list.push({
      m: n(r, c.m), date: dayLabel(String(r[c.date] ?? "")) || String(r[c.date] ?? ""), opening, accrued: opening * (n(r, c.eir) / 12), repayment: n(r, c.pay),
      ead: n(r, c.ead), mpd, cpd: 1 - (1 - (prev?.cpd ?? 0)) * (1 - mpd), lgd: n(r, c.lgd), loss: n(r, c.loss), ecl: n(r, c.ecl),
    });
  }
  return out;
}
/* Server EAD loan walk (N2, ecl-results.dto EadLoan/EadStep). */
export type SrvEadStepDto = {
  m: number; date: string; sinceOrigination: number; instalment: string; balance: string; missed: number; ead: string; pd: string; pdRule: string | null;
  cureRate: string | null; collateral: string; lgw: string; lgd: string; loss: string; df: string; discounted: string;
};
export type SrvEadLoanDto = {
  id: string; customer: string; segment: string; stage: number; reportingDate: string; outstanding: string; discountedCollateral: string;
  treatment: string | null; eclBeforeCap: string; ecl: string; capped: boolean; months: number; steps: SrvEadStepDto[];
};
/** Accrued interest isn't sent: it's what closes opening − instalment + accrued = balance; EIR is backed out of month 1. */
export function fromSrvEad(d: SrvEadLoanDto): { loan: EadLoanV; schedule: MonthV[] } {
  const schedule: MonthV[] = [];
  for (const s of d.steps) {
    const prev = schedule.at(-1);
    const opening = prev ? prev.ead : Number(d.outstanding);
    const mpd = Number(s.pd);
    schedule.push({
      m: s.m, date: dayLabel(s.date) || s.date, opening, accrued: Number(s.balance) - opening + Number(s.instalment), repayment: Number(s.instalment),
      ead: Number(s.ead), mpd, cpd: 1 - (1 - (prev?.cpd ?? 0)) * (1 - mpd), lgd: Number(s.lgd), loss: Number(s.loss), ecl: Number(s.discounted),
    });
  }
  const f = schedule.find((x) => x.opening > 0);
  return {
    loan: {
      id: d.id, customer: d.customer, segment: d.segment, stage: (d.stage || 1) as 1 | 2 | 3, treatment: d.treatment ?? "", outstanding: Number(d.outstanding),
      eir: f ? Math.max(0, (f.accrued / f.opening) * 12) : 0, ecl: Number(d.ecl), eclBeforeCap: Number(d.eclBeforeCap), capped: d.capped, rows: d.months,
    },
    schedule,
  };
}
export function toEad(p: EadPreviewDto | null | undefined): EadV | null {
  if (!p) return null;
  const eirOf = new Map<string, number>();
  const ei = p.rows?.columns.indexOf("EIR") ?? -1, li = p.rows?.columns.indexOf("Loan ID") ?? -1;
  if (ei >= 0) for (const r of p.rows.data) eirOf.set(String(r[li]), Number(r[ei]) || 0);
  const loans = p.loans.map((l): EadLoanV => ({
    id: l.loanId, customer: l.customerId, segment: l.segment, stage: (Number(String(l.stage).replace(/\D/g, "")) || 1) as 1 | 2 | 3,
    treatment: l.treatment, outstanding: l.outstanding, eir: eirOf.get(l.loanId) ?? 0, ecl: l.totalEcl, eclBeforeCap: l.eclBeforeCap, capped: l.capped, rows: l.rows,
  }));
  const groups = Object.entries(p.exceptionCounts ?? {}).sort((a, b) => b[1] - a[1]).map(([label, count], i) => ({ key: label, label, count, color: COLORS[i] ?? "off" }));
  return {
    reportingDate: p.reportingDate, dateFromFile: p.reportingDateSource === "file", loanCount: p.loanCount, loans, schedules: toSchedules(p.rows),
    totals: p.totals, stageSummary: p.stageSummary,
    reconciliation: p.reconciliation.map((r) => ({
      title: r.name, rule: r.detail, passed: r.passed,
      value: Math.abs(r.expected) >= 1000 || !Number.isInteger(r.expected) ? `${money(r.actual)} = ${money(r.expected)}` : `${r.actual} = ${r.expected}`,
    })),
    exceptionGroups: groups, exceptionsTotal: groups.reduce((a, g) => a + g.count, 0),
    exceptionRows: p.exceptions.map((e) => ({ group: e.category, dataset: e.dataset, loan: e.loanId || "-", customer: e.customerId || "-", field: e.field, value: e.value, issue: e.issue, action: e.action })),
    capped: loans.filter((l) => l.capped).map((l) => ({ loan: l, before: l.eclBeforeCap, removed: l.eclBeforeCap - l.ecl })),
  };
}
/** Loan id → segment, from whichever preview knows it (LGD has no segment column). */
export const segmentsOf = (pd: PdPreviewDto | null | undefined, ead: EadPreviewDto | null | undefined) =>
  Object.fromEntries([...(pd?.loans ?? []).map((l) => [l.loan_id, l.segment]), ...(ead?.loans ?? []).map((l) => [l.loanId, l.segment])]);

/* ---------- compute ---------- */
export type EngineV = { key: string; name: string; sub: string; status: "todo" | "now" | "done" | "error"; pct: number; startedAt: number | null; secs: number | null };
export type ComputeV = {
  state: "queued" | "running" | "failed" | "done" | "idle"; pct: number; engines: EngineV[]; startedAt: number | null; secs: number | null;
  failure: { stage: string; message: string; ref: string | null; at: string; affectedLoans: number | null; cancelled: boolean } | null;
};
// Worker engine_progress keys (workers ecl/compute.py), in run order. Each: {status, started_at, finished_at, elapsed_ms}.
const ENGINES: [string, string, string][] = [
  ["prepare", "Prepare inputs", "Read the validated files · lock the inputs"], ["pd", "PD engine", "Transition matrices · 299 monthly powers"],
  ["lgd", "LGD engine", "Discounting collateral · cure rates"], ["ead", "EAD engine", "Forward rundown · expected balances"],
  ["ecl", "ECL assembly", "PD × LGD × EAD · discounting to the reporting date"], ["reconcile", "Reconciliation", "Every total ties back to the inputs"],
  ["workbooks", "Workbooks", "Audit workbooks and exception report"],
];
const DONE = new Set(["needs-review", "returned", "signed-off", "archived"]);
type Prog = StageProgressDto & { started_at?: string | null; finished_at?: string | null; elapsed_ms?: number | null };
export function toCompute(r: Pick<WizardRunDto, "status" | "dbStatus" | "progress" | "failure">): ComputeV {
  const p = (r.progress ?? {}) as Record<string, Prog>;
  const failed = r.status === "failed";
  const fStage = r.failure?.stage?.toLowerCase();
  const engines = ENGINES.filter(([k]) => p[k] || !Object.keys(p).length).map(([key, name, sub]): EngineV => {
    const x = p[key];
    const s = x?.status ?? "pending";
    const status = s === "complete" ? "done" : s === "failed" || s === "error" || (failed && fStage === key) ? "error" : s === "running" ? "now" : "todo";
    return {
      key, name, sub, status, pct: s === "complete" ? 100 : (x?.pct ?? 0),
      startedAt: x?.started_at ? Date.parse(x.started_at) : null, secs: x?.elapsed_ms != null ? x.elapsed_ms / 1000 : null,
    };
  });
  const done = DONE.has(r.status);
  // Stages report no %: a finished stage counts whole, the running one half.
  const pct = done ? 100 : Math.round((engines.reduce((a, e) => a + (e.status === "done" ? 1 : e.status === "now" ? 0.5 : 0), 0) / Math.max(1, engines.length)) * 100);
  const starts = engines.map((e) => e.startedAt).filter((v): v is number => v != null);
  return {
    state: failed ? "failed" : done ? "done" : r.status === "computing" ? (r.dbStatus === "queued" ? "queued" : "running") : "idle",
    pct, engines, startedAt: starts.length ? Math.min(...starts) : null,
    secs: engines.every((e) => e.secs != null) ? engines.reduce((a, e) => a + (e.secs ?? 0), 0) : null,
    failure: failed && r.failure ? { stage: r.failure.stage ?? "", message: r.failure.message, ref: r.failure.ref, at: stamp(r.failure.at), affectedLoans: r.failure.affectedLoans ?? null, cancelled: r.failure.ref === "EC-CANCEL" || r.failure.message.startsWith("Cancelled by") } : null,
  };
}
