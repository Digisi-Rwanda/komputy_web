// Run detail + results DTOs (komputy_server/api/src/modules/ecl/{results,review}/*.dto.ts) → view types for screens/run/*.
// Pure (relative imports only) so run.test.ts runs under node --experimental-strip-types.
import { dateLabel, dateTime, initials, n0, num, slug, toRun, toSegment, type DashboardDto, type RunDto, type SegmentDto, type Stage } from "./ecl.ts";

/* ---------- DTOs ---------- */
export type UploadDto = { id: string; kind: string; filename: string; size: number; sha256: string; rows: number | null; sheets: number | null; status: string | null; warningsAccepted: boolean; at: string };
export type RunDetailDto = RunDto & { inputs: UploadDto[]; reportingPeriod: string | null; description: string | null; combinePdFiles: boolean };
export type SummaryDto = RunDto & { segments: SegmentDto[]; reconciliation: ReconDto[]; priorRunId: string | null };
export type LoanRowDto = { id: string; customer: string; segment: string; stage: number; outstanding: string; ead: string; pd: string; lgd: string; ecl: string; capped: boolean };
export type LoanPageDto = { rows: LoanRowDto[]; next: string | null; total: number };
export type LoanDetailDto = {
  id: string; customer: string; segment: string; stage: number; reportingDate: string; outstanding: string; eclBeforeCap: string; ecl: string; capped: boolean;
  discountedCollateral: string; eir: string | null; treatment: string | null; pdRule: string | null;
  schedule: { month: string; sinceOrigination: number; balance: string; ead: string; pd: string; lgd: string; loss: string; discounted: string }[];
  /** C2: monthly rundown (m, date, EAD, marginal PD, LGD, discount factor, discounted ECL) */
  rundown: { m: number; date: string; ead: string; pd: string; lgd: string; df: string; ecl: string }[];
};
export type ExceptionDto = { id: string; category: string; dataset: string; loan: string; customer: string; rule: string; detail: string; impact: string; value: string; amount: string };
export type ExceptionPageDto = { rows: ExceptionDto[]; next: string | null; total: number; counts: Record<string, number> };
export type ReviewDto = {
  runId: string; state: string; lockedAt: string | null; signedOffAt: string | null; preparedBy: string; preparedById: string; reviewer: string | null; reviewerId: string | null;
  canSignOff: boolean; events: { id: string; action: string; comment: string | null; by: string; byId: string; initials: string; at: string }[];
};
export type OutputDto = { id: string; kind: string; filename: string; sha256: string; size: number; at: string };
export type MethodologyDto = {
  engine: string; releaseDate: string | null; reportingDate: string | null; currency: string; combinePdFiles: boolean; inputHashes: unknown;
  thresholds: { id: string; key: string; label: string; value: string }[]; collateral: { name: string; haircut: string; timeToRealize: number }[];
  segments: string[]; stages: { stage: number; horizon: string; pdRule: string }[];
};
export type AuditDto = { at: string; actor: string; initials: string; action: string; object: string; service: string };
/** C1 ReconCheck (shared.ts): engine rows carry expected/actual/difference + detail, seeded rows formula + rows. */
export type ReconDto = { name: string; passed: boolean; expected: number | null; actual: number | null; difference: number | null; detail: string | null; formula: string | null; rows: [string, string][] };
export type ExplorerDto = { loans: number; ecl: string; exposure: string; cureRate: string | null; avgLgd: string | null; stages: { stage: number; ecl: string; exposure: string; share: string }[] };
export type PdMatrixDto = NonNullable<DashboardDto["pdMatrix"]>;

/* ---------- views ---------- */
export const toRunDetail = (r: RunDetailDto, now = Date.now()) => ({ ...toRun(r, now), inputs: r.inputs.map(toInput), description: r.description });
export type RunDetailV = ReturnType<typeof toRunDetail>;

export const toSummary = (s: SummaryDto) => ({ segments: s.segments.map(toSegment), priorRunId: s.priorRunId, reconciliation: toRecon(s.reconciliation) });

export type LoanV = { id: string; customer: string; segment: string; stage: Stage; outstanding: number; ead: number; pd: number; lgd: number; ecl: number; capped: boolean };
export const toLoan = (l: LoanRowDto): LoanV => ({ id: l.id, customer: l.customer, segment: l.segment, stage: l.stage as Stage, outstanding: n0(l.outstanding), ead: n0(l.ead), pd: n0(l.pd), lgd: n0(l.lgd), ecl: n0(l.ecl), capped: l.capped });

/** Monthly rundown: CHANGE C2 `rundown` when present, else LoanDetail.schedule. Empty when the engine kept no rows. */
export function toLoanDetail(l: LoanDetailDto) {
  let cum = 0;
  const rows = l.rundown?.length
    ? l.rundown.map((x) => ({ month: `M${String(x.m).padStart(2, "0")}`, date: dateLabel(x.date), t: x.m, ead: n0(x.ead), pd: n0(x.pd), lgd: n0(x.lgd), loss: n0(x.ead) * n0(x.pd) * n0(x.lgd), ecl: n0(x.ecl) }))
    : l.schedule.map((x) => ({ month: x.month, date: x.month, t: x.sinceOrigination, ead: n0(x.ead), pd: n0(x.pd), lgd: n0(x.lgd), loss: n0(x.loss), ecl: n0(x.discounted) }));
  const rundown = rows.map(({ pd, ...x }) => {
    cum += pd;
    return { ...x, marginal: pd, cumulative: cum };
  });
  const stage = l.stage as Stage;
  return {
    id: l.id, customer: l.customer, segment: l.segment, segmentSlug: slug(l.segment), stage, reportingDate: dateLabel(l.reportingDate),
    outstanding: n0(l.outstanding), ecl: n0(l.ecl), preCap: l.capped ? n0(l.eclBeforeCap) : null, collateral: n0(l.discountedCollateral),
    eir: num(l.eir), treatment: l.treatment, pdRule: l.pdRule, rundown,
    /** null when the run kept no schedule rows for this loan */
    pd: stage === 3 ? 1 : rundown.length ? cum : null,
    lgd: rundown.length ? rundown.reduce((a, x) => a + x.lgd, 0) / rundown.length : null,
    avgEad: rundown.length ? rundown.reduce((a, x) => a + x.ead, 0) / rundown.length : null,
  };
}
export type LoanDetailV = ReturnType<typeof toLoanDetail>;

export const EXCEPTION_LABEL = { input_validation: "Input validation", ecl_cap: "ECL cap", pd_match: "PD match", reconciliation: "Reconciliation" } as const;
export type ExCat = keyof typeof EXCEPTION_LABEL;
const catKey = (c: string): ExCat => (Object.entries(EXCEPTION_LABEL).find(([, v]) => v.toLowerCase() === c.toLowerCase())?.[0] as ExCat) ?? "input_validation";
export type ExceptionV = { id: string; category: ExCat; categoryLabel: string; dataset: string; loan: string | null; customer: string; field: string; value: string; issue: string; action: string; amount: number };
export const toException = (e: ExceptionDto): ExceptionV => ({
  id: e.id, category: catKey(e.category), categoryLabel: e.category, dataset: e.dataset, loan: e.loan || null, customer: e.customer || "-",
  field: e.rule, value: e.value, issue: e.detail, action: e.impact, amount: n0(e.amount),
});
/** counts keyed by our category ids (server keys are the display labels). */
export const toExceptionCounts = (c: Record<string, number>) =>
  Object.fromEntries((Object.keys(EXCEPTION_LABEL) as ExCat[]).map((k) => [k, Object.entries(c).filter(([l]) => catKey(l) === k).reduce((a, [, n]) => a + n, 0)])) as Record<ExCat, number>;

export type ReviewV = ReturnType<typeof toReview>;
const ACTION: Record<string, string> = { submitted: "Submitted for review", submit: "Submitted for review", resubmitted: "Resubmitted", resubmit: "Resubmitted", returned: "Returned", return: "Returned", signed_off: "Signed off", "signed-off": "Signed off", sign_off: "Signed off", archived: "Archived", archive: "Archived" };
export function toReview(r: ReviewDto) {
  const ev = [...r.events].sort((a, b) => a.at.localeCompare(b.at));
  const isComment = (a: string) => a === "comment" || a === "commented";
  const last = (re: RegExp) => [...ev].reverse().find((e) => re.test(e.action));
  return {
    state: r.state, canSignOff: r.canSignOff, signedOffAt: r.signedOffAt, lockedAt: r.lockedAt,
    preparer: { id: r.preparedById, name: r.preparedBy, initials: initials(r.preparedBy) },
    reviewer: r.reviewerId ? { id: r.reviewerId, name: r.reviewer ?? "Reviewer", initials: initials(r.reviewer ?? "?") } : null,
    /** a submit/resubmit after the latest return */
    submitted: (() => { const s = last(/submit/), ret = last(/return/); return !!s && (!ret || s.at > ret.at); })(),
    submittedEvent: last(/submit/) ?? null,
    signedEvent: last(/sign/) ?? null,
    history: ev.filter((e) => !isComment(e.action)).map((e) => ({ id: e.id, title: `${ACTION[e.action] ?? e.action.replace(/[_-]/g, " ")} by ${e.by}`, sub: dateTime(e.at), note: e.comment, action: e.action })),
    comments: ev.filter((e) => isComment(e.action) || (e.comment && !isComment(e.action))).map((e) => ({ id: e.id, by: { id: e.byId, name: e.by, initials: e.initials }, at: dateTime(e.at), text: e.comment ?? "", action: isComment(e.action) ? null : ACTION[e.action] ?? e.action })),
  };
}

export const KIND_TILE = (k: string) => (k.toUpperCase().startsWith("PD") ? "PD" : k.toUpperCase().startsWith("LGD") ? "LGD" : "EAD");
const size = (b: number) => (b >= 1 << 20 ? `${(b / (1 << 20)).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
export const toInput = (f: UploadDto | Omit<UploadDto, "jobId">) => ({
  id: f.id, kind: KIND_TILE(f.kind), name: f.filename, at: dateTime(f.at),
  meta: [size(f.size), f.sheets != null && `${f.sheets} sheet${f.sheets === 1 ? "" : "s"}`, f.rows != null && `${f.rows.toLocaleString("en-US")} rows`].filter(Boolean).join(" · "),
  warn: f.status === "warn" || f.warningsAccepted, failed: f.status === "error" || f.status === "failed", sha: `${f.sha256.slice(0, 4)}…${f.sha256.slice(-4)}`,
});
export const OUTPUT_LABEL: Record<string, string> = {
  LOAN_DETAIL: "Loan-level results", PORTFOLIO_SUMMARY: "Portfolio summary by segment and stage", PD_CALCS: "PD term structure and matrices",
  LGD: "LGD and collateral allocation", RUNDOWN: "Contractual rundown by month", ECL_SUMMARY: "ECL summary",
};
export const toOutput = (o: OutputDto) => ({ id: o.id, kind: o.kind, name: o.filename, meta: `${OUTPUT_LABEL[o.kind] ?? o.kind.replace(/_/g, " ").toLowerCase()} · ${size(o.size)} · ${dateTime(o.at)}` });

const thr = (t: MethodologyDto["thresholds"][number]) => {
  const v = Number(t.value);
  return /share|rate|band/i.test(t.key) && v <= 1 ? `${(v * 100).toFixed(1)}%` : /gap/i.test(t.key) ? `${t.value} month${v === 1 ? "" : "s"}` : Number.isFinite(v) ? v.toLocaleString("en-US") : t.value;
};
export const toMethodology = (m: MethodologyDto) => ({
  engine: m.engine, released: m.releaseDate ? dateLabel(m.releaseDate) : "unknown", currency: m.currency, combinePdFiles: m.combinePdFiles,
  thresholds: m.thresholds.map((t) => [`${t.label} · ${t.id}`, thr(t)] as [string, string]),
  haircuts: m.collateral.map((c) => [c.name, `${Number(c.haircut).toFixed(1)}% / ${c.timeToRealize} mo`] as [string, string]),
  segments: m.segments, stages: m.stages.map((s) => [`Stage ${s.stage} · ${s.horizon}`, s.pdRule] as [string, string]),
  hashes: m.inputHashes && typeof m.inputHashes === "object" ? Object.entries(m.inputHashes as Record<string, unknown>).map(([k, v]) => [k, String(v)] as [string, string]) : [],
});
export const toAudit = (a: AuditDto[]) => a.map((e, i) => ({ id: `${e.at}-${i}`, who: e.initials, actor: e.actor, action: e.action, sub: e.object, at: dateTime(e.at), system: !e.actor || /system/i.test(e.actor) }));

const amt = (n: number | null) => (n == null ? null : n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
export function toRecon(r: ReconDto[] | null | undefined) {
  return (r ?? []).map((c, i) => ({
    code: `RC-${String(i + 1).padStart(2, "0")}`, title: c.name,
    body: [c.formula, c.detail].filter(Boolean).join(" · "),
    detail: [
      ...(c.rows ?? []), // older runs have no rows
      ...([["Expected", amt(c.expected)], ["Actual", amt(c.actual)], ["Difference", amt(c.difference)]].filter(([, v]) => v != null) as [string, string][]),
    ],
    status: (c.passed ? "pass" : "block") as "pass" | "block",
  }));
}

/** N4 pd-history page (offset/limit). */
export type PdHistoryDto = {
  segment: string; available: boolean; total: number; counts: { "EC-16": number; "EC-17": number };
  rows: { id: string; month: string; monthKey: string; from: number | string; to: number | string; final: boolean; flag: "EC-16" | "EC-17" | null }[];
};
export type PdHistoryRow = { id: string; month: string; from: string; to: string; final: boolean; flag: string | null };
export const toPdHistoryRows = (d: PdHistoryDto) => d.rows.map((r): PdHistoryRow => ({ id: r.id, month: r.month, from: String(r.from), to: String(r.to), final: r.final, flag: r.flag }));

/** PD matrix for one segment: rows S1..S3 → cols S1..S3, Offbooks (probabilities 0..1). */
export const toPdMatrix = (m: PdMatrixDto) => ({
  segment: m.segment, segments: m.segments, rows: m.rows.map((r) => r.replace(/^S(\d)$/, "Stage $1")), cols: m.cols.map((c) => c.replace(/^S(\d)$/, "Stage $1")),
  cells: m.values.map((row) => row.map((v) => n0(v))), cureRate: num(m.cureRate),
});
