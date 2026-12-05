// ECL module screens (compare, reports, setup, get-started). DTOs mirror komputy_server/api/src/modules/ecl/{shared,results/ecl-results,reports/ecl-reports,setup/ecl-setup}.dto.ts.
import type { Status } from "@/components/app/atoms/StatusChip";

/* ---------- DTOs ---------- */
export type RunDto = {
  id: string; ref: string; name: string; reportingDate: string; status: string; dbStatus: string; engine: string; currency: string;
  totalEcl: string | null; exposure: string | null; coverage: string | null; loans: number; createdBy: string; reviewer: string | null;
  signedOffAt: string | null; updatedAt: string; sample: boolean;
};
export type MovementDto = { label: string; value: string; kind?: "total" };
export type MoverDto = { loanId: string; segment: string; stageA: number | null; stageB: number | null; eclA: string; eclB: string };
/** migration is 4x4: rows = stage in A then "New in B", cols = stage in B then "Derecognised" (migrationLabels). */
export type ComparisonDto = {
  a: string; b: string; migration: number[][]; migrationLabels: { rows: string[]; cols: string[] }; movement: MovementDto[]; movers: MoverDto[];
  segments: { segment: string; a: string; b: string; delta: string | null }[];
};
export type KindDto = { id: string; name: string; twoRuns: boolean; description: string; formats: ("xlsx" | "csv")[]; format: "xlsx" | "csv"; size: string };
export type ExportDto = {
  id: string; fileId: string | null; name: string; purpose: string; by: string | null; at: string; status: "ready" | "pending" | "failed"; size: number | null;
  error: string | null; kind: string | null; run: { id: string; ref: string | null } | null;
};
export type ExportsDto = { items: ExportDto[]; nextCursor: string | null };
export type ExportStatusDto = { jobId: string; status: "pending" | "ready" | "failed"; fileId: string | null; error: string | null };
export type QueuedDto = { queued: true; runId: string; kind: string; jobId?: string };
export type DownloadDto = { url: string; expiresAt: string };
export type SegmentDto = { id: string; name: string; code: string | null; active: boolean; runsCount: number; loans: number; source: string; createdAt: string; updated: string };
export type CollateralDto = { id: string; name: string; haircut: string; timeToRealize: number; isActive: boolean; usedLastRun: string | null; createdAt: string; updated: string };
export type ThresholdsDto = {
  values: Record<string, string>; defaults: Record<string, string>; updatedAt: string | null;
  rows: { id: string; key: string; label: string; description: string; unit: string; group: string; value: string; def: string }[];
  version: number; changedBy: string | null; changedAt: string;
  /** Up to 10 previous versions, newest first. */
  history: { version: number; changedBy: string | null; changedAt: string; values: Record<string, string> }[];
};
export type TemplateDto = { id: string; kind: string; name: string; version: number; isDefault: boolean; hasFile: boolean; updatedAt: string };
export type SetupDto = { segments: SegmentDto[]; collateral: CollateralDto[]; thresholds: ThresholdsDto; templates: TemplateDto[] };
export type DefaultsDto = { currency: string; reviewerId: string | null; reviewers: { id: string; name: string }[]; updatedAt: string | null };

/* ---------- views ---------- */
const TZ = "Africa/Kigali";
export const day = (iso: string | null | undefined) =>
  iso ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: TZ }).format(new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso)) : "-";
export const stamp = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: TZ }).format(new Date(iso));
const num = (s: string | null) => (s == null ? null : Number(s));

export type ModRun = {
  id: string; ref: string; name: string; status: Status; reportingDate: string; engine: string; currency: string;
  totalEcl: number | null; exposure: number | null; coverage: number | null; loans: number; createdBy: string; reviewer: string | null;
  signedOff: string | null; updated: string; sample: boolean;
};
export const toRun = (r: RunDto): ModRun => ({
  id: r.id, ref: r.ref, name: r.name, status: (r.dbStatus || r.status).replace(/-/g, "_") as Status, reportingDate: day(r.reportingDate),
  engine: r.engine, currency: r.currency, totalEcl: num(r.totalEcl), exposure: num(r.exposure),
  coverage: r.coverage == null ? null : Number(r.coverage) * 100, // fraction → percent
  loans: r.loans, createdBy: r.createdBy, reviewer: r.reviewer, signedOff: r.signedOffAt && day(r.signedOffAt), updated: day(r.updatedAt), sample: !!r.sample,
});

export type CompareView = {
  opening: number; closing: number; steps: { label: string; value: number }[];
  migration: number[][]; migrationLabels: { rows: string[]; cols: string[] }; segments: { segment: string; a: number; b: number; delta: number | null }[];
  movers: { loanId: string; segment: string; stageA: number | null; stageB: number | null; eclA: number; eclB: number; delta: number }[];
};
/** Totals come from the server's movement rows (opening/closing); steps are everything between. */
export const toCompare = (c: ComparisonDto): CompareView => {
  const tot = c.movement.filter((m) => m.kind === "total");
  return {
    opening: Number(tot[0]?.value ?? 0), closing: Number(tot.at(-1)?.value ?? 0),
    steps: c.movement.filter((m) => m.kind !== "total").map((m) => ({ label: m.label, value: Number(m.value) })),
    migration: c.migration, migrationLabels: c.migrationLabels,
    movers: c.movers.map((m) => ({ ...m, eclA: Number(m.eclA), eclB: Number(m.eclB), delta: Number(m.eclB) - Number(m.eclA) })),
    segments: c.segments.map((s) => ({ segment: s.segment, a: Number(s.a), b: Number(s.b), delta: s.delta == null ? null : Number(s.delta) * 100 })),
  };
};

export type ExportRow = {
  id: string; fileId: string | null; file: string; kind: string; reportKind: string | null; run: { id: string; ref: string } | null;
  by: string; status: "pending" | "ready" | "failed"; size: string; created: string; error?: string;
};
export const fmtBytes = (n: number | null) => (n == null ? "-" : n < 1024 ? `${n} B` : n < 1048576 ? `${Math.round(n / 1024)} KB` : `${(n / 1048576).toFixed(1)} MB`);
export const toExport = (e: ExportDto): ExportRow => ({
  id: e.id, fileId: e.fileId, file: e.name, kind: e.purpose === "ecl-bundle" ? "Bundle" : "Report", reportKind: e.kind,
  run: e.run && { id: e.run.id, ref: e.run.ref ?? "-" }, by: e.by ?? "-", status: e.status, size: fmtBytes(e.size), created: stamp(e.at), error: e.error ?? undefined,
});

export type SetupSeg = { id: string; name: string; code: string; active: boolean; runs: number; loans: number; created: string };
export type SetupCollateral = { id: string; name: string; haircut: number; months: number; active: boolean; usedLastRun: string | null };
/** Percent-unit thresholds are fractions on the wire; the form edits them as 0-100. */
export type ThresholdRow = { key: string; id: string; label: string; description: string; group: string; unit: string; value: string; def: string };
export const toSetup = (s: SetupDto) => ({
  segments: s.segments.map((x): SetupSeg => ({ id: x.id, name: x.name, code: x.code ?? "", active: x.active, runs: x.runsCount, loans: x.loans, created: day(x.createdAt) })),
  collateral: s.collateral.map((x): SetupCollateral => ({ id: x.id, name: x.name, haircut: Number(x.haircut), months: x.timeToRealize, active: x.isActive, usedLastRun: x.usedLastRun })),
  thresholds: s.thresholds.rows.map((r): ThresholdRow => ({ ...r, value: fromWire(r.unit, r.value), def: fromWire(r.unit, r.def) })),
  thresholdsChanged: s.thresholds.updatedAt && stamp(s.thresholds.updatedAt),
  thresholdsVersion: { version: s.thresholds.version, by: s.thresholds.changedBy ?? "Komputy defaults", at: stamp(s.thresholds.changedAt) },
  /** Previous versions in form units (percent rows as 0-100), newest first. */
  thresholdHistory: s.thresholds.history.map((h) => ({
    version: h.version, by: h.changedBy ?? "Komputy defaults", at: stamp(h.changedAt),
    values: Object.fromEntries(s.thresholds.rows.map((r) => [r.key, h.values[r.key] == null ? "-" : fromWire(r.unit, h.values[r.key])])),
  })),
  templates: s.templates,
});
const trim = (v: number) => String(+v.toFixed(4));
export const fromWire = (unit: string, v: string) => (unit === "percent" ? trim(Number(v) * 100) : trim(Number(v)));
/** Form values → PUT /ecl/setup/thresholds body (counts as ints, percents back to fractions). */
export const toThresholdsBody = (rows: ThresholdRow[], vals: Record<string, string>) =>
  Object.fromEntries(rows.map((r) => [r.key, r.unit === "percent" ? String(+(Number(vals[r.key]) / 100).toFixed(4)) : Math.round(Number(vals[r.key]))]));
