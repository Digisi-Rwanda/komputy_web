// ECL DTOs (komputy_server/api/src/modules/ecl/{shared,runs/*.dto,results/*.dto}.ts) → view types for the ECL overview and runs list.
// Pure: no React, no "@/" imports, so node --experimental-strip-types can run ecl.test.ts against contracts/recorded.

/* ---------- DTOs (decimal strings for money and rates) ---------- */
export type StageDto = { stage: number; ecl: string; exposure: string; share: string; loans: number };
export type RunDto = {
  id: string; ref: string; name: string; reportingDate: string; status: string; dbStatus: string; engine: string; currency: string;
  totalEcl: string | null; exposure: string | null; coverage: string | null; deltaVsPrior: string | null; stages: StageDto[];
  loans: number; exceptions: number; checksPassed: number; checksTotal: number; createdBy: string; createdById: string;
  reviewer: string | null; reviewerId: string | null; signedOffAt: string | null; createdAt: string; updatedAt: string;
  step?: number; stepLabel?: string; failure: { stage: string | null; message: string; ref: string | null; at: string | null; affectedLoans: number | null } | null;
  progress: unknown; locked: boolean; supersedes: string | null; sample: boolean; warnings: string[];
};
export type Facet = { value: string; n: number; label?: string };
export type RunListDto = { items: RunDto[]; nextCursor: string | null; total: number; facets: { year: Facet[]; creator: Facet[]; status: Facet[] } };
export type QuotaDto = { state: string; used: number; limit: number | null; unit: string };
export type SegmentDto = { segment: string; loans: number; exposure: string; ecl: string; coverage: string | null; delta: string | null; stages: string[] };
export type TrendDto = { runId: string; month: string; reportingDate: string; s1: string; s2: string; s3: string; total: string };
export type MovementDto = { label: string; value: string; kind?: "total" };
export type PdMatrixDto = { segment: string | null; segments: string[]; month: number; rows: string[]; cols: string[]; values: string[][]; cureRate: string | null };
export type DashboardDto = {
  latest: RunDto | null; prior: RunDto | null; segments: SegmentDto[]; trend: TrendDto[]; movement: MovementDto[]; pdMatrix: PdMatrixDto | null;
  counts: { needsReview: number; failed: number; inProgress: number };
};
export type SetupDto = {
  segments: { id: string; name: string; active: boolean }[];
  collateral: { id: string; name: string; isActive: boolean }[];
  thresholds: { values: Record<string, string>; defaults: Record<string, string>; updatedAt: string | null };
  templates: { kind: string; hasFile: boolean }[];
};
export type DefaultsDto = { currency: string; reviewerId: string | null; reviewers: { id: string; name: string }[] };

/* ---------- formatting ---------- */
const TZ = "Africa/Kigali";
export const num = (s: string | null | undefined) => (s == null || s === "" ? null : Number(s));
export const n0 = (s: string | null | undefined) => Number(s ?? 0) || 0;
const parts = (o: Intl.DateTimeFormatOptions) => {
  const f = new Intl.DateTimeFormat("en-US", { ...o, hour12: false, timeZone: TZ });
  return (d: Date) => Object.fromEntries(f.formatToParts(d).map((p) => [p.type, p.value])) as Record<string, string>;
};
const DP = parts({ day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
// en-US parts in day-month-year order ("30 Sep 2026"); en-GB would print "Sept".
const D = { format: (d: Date) => { const p = DP(d); return `${p.day} ${p.month} ${p.year}`; } };
const DT = { format: (d: Date) => { const p = DP(d); return `${p.day} ${p.month} ${p.year} ${p.hour === "24" ? "00" : p.hour}:${p.minute}`; } };
/** "2026-09-30" → "30 Sep 2026"; free text (a reporting period) passes through. */
export const dateLabel = (s: string | null | undefined) => (!s ? "" : /^\d{4}-\d{2}-\d{2}/.test(s) ? D.format(new Date(s.length === 10 ? `${s}T12:00:00Z` : s)) : s);
export const dateTime = (iso: string | null | undefined) => (iso ? DT.format(new Date(iso)) : "");
/** "just now", "12 min ago", "3 h ago", then the date. */
export function ago(iso: string | null | undefined, now = Date.now()) {
  if (!iso) return "";
  const m = Math.round((now - Date.parse(iso)) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  if (m < 24 * 60) return `${Math.round(m / 60)} h ago`;
  return dateLabel(iso);
}
export const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";
export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "segment";

/* ---------- run ---------- */
export type RunStatus = "draft" | "validating" | "needs_fixing" | "queued" | "computing" | "complete" | "needs_review" | "returned" | "signed_off" | "failed" | "archived";
const KNOWN = new Set<RunStatus>(["draft", "validating", "needs_fixing", "queued", "computing", "complete", "needs_review", "returned", "signed_off", "failed", "archived"]);
/** Server UI status ("needs-review", "ready", …) → StatusChip key. "ready" is a validated draft. */
export const toStatus = (s: string): RunStatus => {
  const k = s.replace(/-/g, "_") as RunStatus;
  return KNOWN.has(k) ? k : "draft";
};
export const STAGE_LABEL = { 1: "Performing", 2: "SICR", 3: "Credit impaired" } as const;
export type Stage = 1 | 2 | 3;
export type StageV = { stage: Stage; label: string; ecl: number; outstanding: number; loans: number; coverage: number; share: number };
export type Person = { id: string; name: string; initials: string };
export type RunV = {
  id: string; ref: string; name: string; reportingDate: string; status: RunStatus; serverStatus: string; step?: string; stepNo?: number;
  author: Person; reviewer: Person | null; currency: string; engine: string;
  /** null until computed */
  totalEcl: number | null; exposure: number | null; coverage: number | null; deltaPct: number | null; loans: number | null;
  stages: StageV[]; exceptions: number; reconciliation: { passed: number; total: number };
  updated: string; updatedAt: string; createdAt: string; signedOffAt: string | null; failure: RunDto["failure"]; locked: boolean; sample: boolean; warnings: string[];
};
const person = (id: string | null, name: string | null): Person | null => (id ? { id, name: name || "Unknown", initials: initials(name || "?") } : null);

export function toRun(r: RunDto, now = Date.now()): RunV {
  const total = num(r.totalEcl);
  const computed = total != null && r.loans > 0;
  return {
    id: r.id, ref: r.ref, name: r.name, reportingDate: dateLabel(r.reportingDate), status: toStatus(r.status), serverStatus: r.status,
    step: r.stepLabel ? `Step ${r.step}/7 · ${r.stepLabel}` : undefined, stepNo: r.step,
    author: person(r.createdById, r.createdBy)!, reviewer: person(r.reviewerId, r.reviewer), currency: r.currency, engine: r.engine,
    totalEcl: computed ? total : null, exposure: computed ? num(r.exposure) : null, coverage: computed ? num(r.coverage) : null,
    deltaPct: r.deltaVsPrior == null ? null : Number(r.deltaVsPrior) * 100, loans: computed ? r.loans : null,
    stages: r.stages.map((s) => {
      const ecl = n0(s.ecl), out = n0(s.exposure);
      return { stage: s.stage as Stage, label: STAGE_LABEL[s.stage as Stage] ?? `Stage ${s.stage}`, ecl, outstanding: out, loans: s.loans, coverage: out ? ecl / out : 0, share: n0(s.share) };
    }),
    exceptions: r.exceptions, reconciliation: { passed: r.checksPassed, total: r.checksTotal },
    updated: ago(r.updatedAt, now), updatedAt: r.updatedAt, createdAt: r.createdAt, signedOffAt: r.signedOffAt,
    failure: r.failure, locked: r.locked, sample: r.sample, warnings: r.warnings,
  };
}

/** Wizard path for a draft's next step (agent B's wizard reads ?run=<id>). */
export const wizardHref = (r: Pick<RunV, "id" | "stepNo"> & { failure?: RunDto["failure"] }) => {
  const byFailure = r.failure?.stage?.toLowerCase();
  const seg = byFailure && ["pd", "lgd", "ead"].includes(byFailure) ? byFailure : ({ 2: "pd", 3: "lgd", 4: "ead", 5: "review", 6: "compute" } as Record<number, string>)[r.stepNo ?? 0];
  return `/ecl/runs/new${seg ? `/${seg}` : ""}?run=${r.id}`;
};

/* ---------- runs list ---------- */
export type RunListV = {
  runs: RunV[]; next: string | null; total: number;
  facets: { year: { value: string; label: string; count: number }[]; creator: { value: string; label: string; count: number }[]; status: { value: string; label: string; count: number }[] };
};
export function toRunList(d: RunListDto, statusLabel: (s: RunStatus) => string = (s) => s, now = Date.now()): RunListV {
  return {
    runs: d.items.map((r) => toRun(r, now)), next: d.nextCursor, total: d.total,
    facets: {
      year: d.facets.year.map((f) => ({ value: f.value, label: f.value || "No date", count: f.n })),
      creator: d.facets.creator.map((f) => ({ value: f.value, label: f.label ?? f.value, count: f.n })),
      status: d.facets.status.map((f) => ({ value: f.value, label: statusLabel(toStatus(f.value)), count: f.n })),
    },
  };
}
export const toQuota = (q: QuotaDto) => ({ used: q.used, limit: q.limit, unlimited: q.limit == null });

/* ---------- dashboard ---------- */
export type SegmentV = { segment: string; slug: string; loans: number; outstanding: number; ecl: number; coverage: number; deltaPts: number | null; mix: [number, number, number] };
export const toSegment = (s: SegmentDto): SegmentV => {
  const out = n0(s.exposure), ecl = n0(s.ecl);
  // shortcut: SegmentRow.stages is ECL by stage (not exposure); the mix bar shows ECL mix, add exposure by stage server-side if the bar must show exposure.
  const st = [0, 1, 2].map((i) => n0(s.stages[i])) as [number, number, number];
  return { segment: s.segment, slug: slug(s.segment), loans: s.loans, outstanding: out, ecl, coverage: num(s.coverage) ?? (out ? ecl / out : 0), deltaPts: s.delta == null ? null : Number(s.delta) * 100, mix: st };
};

export type DashboardV = {
  latest: RunV; prior: RunV | null; segments: SegmentV[];
  trend: { id: string; month: string; reportingDate: string; s1: number; s2: number; s3: number; total: number }[];
  movement: { label: string; value: number; total?: boolean }[];
  counts: DashboardDto["counts"];
  insights: { icon: "trend" | "pie" | "check"; text: string }[];
};
const fmt2 = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pctS = (v: number, d = 1) => `${(v * 100).toFixed(d)}%`;

/** Plain-language lines derived from the latest run (no fixture text). */
export function insightsOf(run: RunV, segments: SegmentV[], prior: RunV | null): DashboardV["insights"] {
  const out: DashboardV["insights"] = [];
  const total = run.totalEcl ?? 0;
  const top = [...segments].sort((a, b) => b.ecl - a.ecl)[0];
  if (top && total) out.push({ icon: "pie", text: `${top.segment} carries ${pctS(top.ecl / total)} of the provision across ${top.loans.toLocaleString("en-US")} loans.` });
  const hi = [...segments].sort((a, b) => b.coverage - a.coverage)[0];
  if (hi && segments.length > 1) out.push({ icon: "trend", text: `${hi.segment} has the highest coverage at ${pctS(hi.coverage, 2)}.` });
  if (prior?.totalEcl != null && total) {
    const d = total - prior.totalEcl;
    out.push({ icon: "trend", text: `Total ECL ${d >= 0 ? "rose" : "fell"} ${run.currency} ${fmt2(Math.abs(d))} vs ${prior.ref}.` });
  }
  const r = run.reconciliation;
  out.push({ icon: "check", text: r.total ? `Reconciliation ${r.passed} / ${r.total} passed${run.exceptions ? `; ${run.exceptions.toLocaleString("en-US")} exceptions logged` : ""}.` : "Reconciliation checks are not recorded for this run." });
  return out.slice(0, 3);
}

/** GET /ecl/trend?months= (also the dashboard's trend). Adds the year to the label when the points span more than one ("Mar 25", "Mar 26"). */
export const toTrend = (t: TrendDto[]): DashboardV["trend"] => {
  const multi = new Set(t.map((x) => x.reportingDate.slice(0, 4))).size > 1;
  return t.map((x) => ({ id: x.runId, month: multi ? `${x.month} ${x.reportingDate.slice(2, 4)}` : x.month, reportingDate: dateLabel(x.reportingDate), s1: n0(x.s1), s2: n0(x.s2), s3: n0(x.s3), total: n0(x.total) }));
};
/** Cancelled computes fail with EC-CANCEL and a "Cancelled by <name> …" message: not an engine error. */
export const isCancelled = (f: RunDto["failure"]) => !!f && (f.ref === "EC-CANCEL" || /^cancelled by /i.test(f.message));

/** null when there are no computed runs: the overview shows its empty state. */
export function toDashboard(d: DashboardDto, now = Date.now()): DashboardV | null {
  if (!d.latest) return null;
  const latest = toRun(d.latest, now), prior = d.prior ? toRun(d.prior, now) : null;
  const segments = d.segments.map(toSegment);
  return {
    latest, prior, segments, counts: d.counts,
    // add the year to the label when the trend spans more than one ("Mar 25", "Mar 26")
    trend: toTrend(d.trend),
    movement: d.movement.map((m) => ({ label: m.label, value: n0(m.value), total: m.kind === "total" || undefined })),
    insights: insightsOf(latest, segments, prior),
  };
}

/** Setup checklist for the empty overview, from GET /ecl/setup (+ /ecl/setup/defaults for the reviewer). */
export function toSetupChecklist(s: SetupDto, d?: DefaultsDto | null) {
  const seg = s.segments.filter((x) => x.active).length;
  const col = s.collateral.filter((x) => x.isActive).length;
  const custom = Object.keys(s.thresholds.values).some((k) => Number(s.thresholds.values[k]) !== Number(s.thresholds.defaults[k]));
  const reviewer = d?.reviewerId ? d.reviewers.find((r) => r.id === d.reviewerId)?.name ?? "set" : null;
  return [
    { label: `Segments · ${seg} active`, done: seg > 0, action: seg ? undefined : "Add" },
    { label: `Collateral types · ${col} added`, done: col > 0, action: col ? undefined : "Add" },
    { label: `Thresholds · ${custom ? "customised" : "defaults in use"}`, done: custom || !!s.thresholds.updatedAt, action: custom ? undefined : "Review" },
    { label: `Default reviewer · ${reviewer ?? "not set"}`, done: !!reviewer, action: reviewer ? undefined : "Set" },
  ];
}
