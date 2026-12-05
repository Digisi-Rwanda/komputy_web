// Batch 2 · module screens (P31 compare, P32 reports, P33 setup, P34 sample + locked leases).
// Same story as ../fixtures: Kivu Commercial Bank, RUN-0142 Q3 signed off, RUN-0143 Dec 2026 awaiting sign off.
import { people as p, runs, products, type Run } from "../fixtures.ts";
import { run143Row, loans, segmentRows } from "./run.ts";

/* ---------- P31 compare ---------- */
// One RUN-0143 for every screen: list row and segment totals come from the run-detail fixtures.
export const run0143: Run = run143Row;
const SEG = ["Retail", "SME", "Corporate", "Mortgage"] as const;
type Snap = { run: Run; signed?: string; coverage: number; exposure: number; segments: Record<(typeof SEG)[number], number> };
const byId = (id: string) => runs.find((r) => r.id === id)!;
export const snaps: Record<string, Snap> = {
  "RUN-0138": { run: byId("RUN-0138"), signed: "signed off 3 Jul by Jean Habimana", coverage: 2.32, exposure: 553.8e6, segments: { Retail: 5781220.4, SME: 3388150.62, Corporate: 2238903.11, Mortgage: 1461839.89 } },
  "RUN-0142": { run: byId("RUN-0142"), signed: "signed off 2 Oct by Jean Habimana", coverage: 2.31, exposure: 556.1e6, segments: { Retail: 5812440.18, SME: 3401220.35, Corporate: 2160904.07, Mortgage: 1471645.95 } },
  "RUN-0143": { run: run0143, coverage: 4.77, exposure: 88061420.35, segments: Object.fromEntries(segmentRows(loans).map((r) => [r.segment, Math.round(r.ecl * 100) / 100])) as Snap["segments"] },
};
// rows = stage in A (S1,S2,S3,NEW in B), cols = stage in B (S1,S2,S3,Derecognised); [count, USD M?]
type Cell = [number, number?];
type Pair = { movement: [string, number][]; matrix: Cell[][]; movers: { loan: string; segment: string; from: string; to: string; a: number | null; b: number }[]; note: string };
const pairs: Record<string, Pair> = {
  "RUN-0138|RUN-0142": {
    movement: [["New loans", 418220.31], ["Derecognised", -381904.12], ["Stage migration", 309560.48], ["PD change", -208431.7], ["LGD change", -161348.44]],
    matrix: [
      [[31820, 338.2], [1240, 14.1], [96, 1.8], [794, 6.9]],
      [[1108, 12.4], [8410, 98.6], [512, 7.2], [210, 2.1]],
      [[22, 0.2], [61, 0.8], [3410, 40.3], [222, 2.6]],
      [[1534, 14.9], [96, 1.1], [3, 0.1], [0]],
    ],
    movers: [
      { loan: "LN-2024-SME-0418", segment: "SME", from: "2", to: "3", a: 48210.55, b: 131904.12 },
      { loan: "LN-2024-RET-2291", segment: "Retail", from: "1", to: "2", a: 3120.4, b: 41880.06 },
      { loan: "LN-2023-COR-0077", segment: "Corporate", from: "2", to: "2", a: 296400.0, b: 214950.31 },
      { loan: "LN-2024-SME-0102", segment: "SME", from: "3", to: "2", a: 102775.8, b: 47310.22 },
      { loan: "LN-2025-MTG-0019", segment: "Mortgage", from: "NEW", to: "1", a: null, b: 9842.1 },
    ],
    note: "Corporate fell after collateral revaluation; coverage 1.63%.",
  },
  "RUN-0142|RUN-0143": {
    movement: [["New loans", 1120404.18], ["Derecognised", -10402118.66], ["Stage migration", 612300.25], ["PD change", 188240.9], ["LGD change", -166659.6]],
    matrix: [
      [[38], [4], [0], [34442]],
      [[2], [9], [1], [9795]],
      [[0], [0], [6], [4015]],
      [[0], [0], [0], [0]],
    ],
    movers: [
      { loan: "LN-2024-COR-0031", segment: "Corporate", from: "2", to: "3", a: 210440.1, b: 498120.66 },
      { loan: "LN-2024-SME-0418", segment: "SME", from: "3", to: "3", a: 131904.12, b: 188210.4 },
      { loan: "LN-2025-RET-0907", segment: "Retail", from: "1", to: "2", a: 2210.5, b: 30118.25 },
      { loan: "LN-2023-COR-0077", segment: "Corporate", from: "2", to: "1", a: 214950.31, b: 61204.0 },
      { loan: "LN-2024-SME-0102", segment: "SME", from: "2", to: "2", a: 47310.22, b: 20114.9 },
    ],
    note: "60 loans carried into Dec; the rest of the book was derecognised from this run's input files.",
  },
};
const flip = (q: Pair): Pair => ({
  movement: q.movement.map(([l, v]) => [l, -v]),
  matrix: [0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => q.matrix[c][r])), // NEW row ↔ Derecognised col
  movers: q.movers.map((m) => ({ ...m, from: m.to, to: m.from, a: m.b, b: m.a ?? 0 })),
  note: q.note,
});
export const compareRuns = Object.values(snaps).map((s) => s.run);
// GET /api/ecl/runs/compare?a=&b=
export const getCompare = async (a = "RUN-0142", b = "RUN-0143") => {
  const missing = [a, b].filter((id) => !snaps[id]);
  const same = a === b;
  if (!snaps[a] || !snaps[b] || a === b) [a, b] = ["RUN-0142", "RUN-0143"];
  const pair = pairs[`${a}|${b}`] ?? (pairs[`${b}|${a}`] && flip(pairs[`${b}|${a}`])) ?? null;
  return { a: snaps[a], b: snaps[b], pair, runs: compareRuns, segments: SEG, missing, same };
};

/* ---------- P32 reports ---------- */
export type ReportKind = "board" | "workbook" | "exceptions" | "pd" | "notes" | "bundle";
export const reportKinds: { id: ReportKind; name: string; body: string; ext: string; size: string }[] = [
  { id: "board", name: "Board pack", body: "Summary, movement, stage split, sign-off page", ext: ".PDF", size: "~2.4 MB" },
  { id: "workbook", name: "Full results workbook", body: "Every loan, every month, all steps", ext: ".XLSX", size: "~8.1 MB" },
  { id: "exceptions", name: "Exception register", body: "All 37 exceptions and actions taken", ext: ".CSV", size: "~40 KB" },
  { id: "pd", name: "PD term structure", body: "Matrices, powers and marginal PDs", ext: ".XLSX", size: "~1.2 MB" },
  { id: "notes", name: "Disclosure notes · IFRS 7", body: "Credit risk notes, ready to edit", ext: ".DOCX", size: "~180 KB" },
  { id: "bundle", name: "Bundle", body: "All of the above plus input files", ext: ".ZIP", size: "~13 MB" },
];
export type ExportRow = { file: string; kind: string; run: string; by: typeof p.aline; status: "preparing" | "ready" | "failed" | "expired"; size: string; created: string; error?: string };
export const exportsList: ExportRow[] = [
  { file: "ecl-board-pack-Q3-2026.pdf", kind: "Board pack", run: "RUN-0142", by: p.jean, status: "ready", size: "2.4 MB", created: "3 Dec 09:31" },
  { file: "results-RUN-0142.xlsx", kind: "Full results workbook", run: "RUN-0142", by: p.aline, status: "ready", size: "8.1 MB", created: "2 Oct 17:20" },
  { file: "exceptions-RUN-0142.csv", kind: "Exception register", run: "RUN-0142", by: p.aline, status: "ready", size: "41 KB", created: "2 Oct 17:18" },
  { file: "ifrs7-notes-Q2-2026.docx", kind: "Disclosure notes", run: "RUN-0138", by: p.jean, status: "ready", size: "176 KB", created: "4 Jul 10:02" },
  { file: "bundle-RUN-0136.zip", kind: "Bundle", run: "RUN-0136", by: p.eric, status: "failed", size: "-", created: "11 Nov 16:40", error: "Run failed, no results" },
  { file: "pd-terms-RUN-0138.xlsx", kind: "PD term structure", run: "RUN-0138", by: p.aline, status: "expired", size: "1.1 MB", created: "3 Jul 11:15" },
];
// GET /api/ecl/reports/exports + /api/ecl/runs?status=signed_off
export const getReports = async () => ({ kinds: reportKinds, exports: exportsList, total: 23, keepDays: 90, runs: runs.filter((r) => r.status === "signed_off"), compareTo: "RUN-0138 (Q2 2026)" });

/* ---------- P33 setup ---------- */
export const setupSegments = [
  { name: "Corporate", code: "COR", loans: 4210, created: "12 Jan 2026" },
  { name: "Retail", code: "RET", loans: 31804, created: "12 Jan 2026" },
  { name: "SME", code: "SME", loans: 9116, created: "12 Jan 2026" },
  { name: "Mortgage", code: "MTG", loans: 3182, created: "4 Mar 2026" },
];
export const thresholds = {
  version: 4, changed: "Aline Mugisha · 30 Nov 2026 14:12",
  cureMin: 2.0, cureMax: 90.0, spike: 10, minHistory: 3, s3Limit: 40.0, cap: true,
};
// GET /api/ecl/setup (segments, thresholds/current, versions)
export const getSetup = async () => ({ segments: setupSegments, thresholds, versions: "Thresholds v4 · Segments v2 · Collateral v4", lastRun: "RUN-0142" });

/* ---------- P34 sample + locked leases ---------- */
// GET /api/ecl/runs/RUN-0134 (sample)
export const sample = { run: "RUN-0134", loans: 60, quota: 20 };
// GET /api/entitlements/services/leases + /api/workspaces/current/admins + /api/access-requests?service=leases
export const getLockedLeases = async () => ({
  endedOn: "2 Dec 2026", leases: 8, limit: 10, liability: 4.21e6, rou: 3.88e6,
  admins: [p.aline, { ...p.jean, role: "Admin" }],
  request: { id: "REQ-0201", at: "3 Dec 2026 09:40", to: p.aline, reason: "Nov close is due and I need to post journals." },
});

/* ---------- Locked "soon" products (Credit Score, IFRS 17): not in the references, reached from the nav ---------- */
const soon = {
  "credit-score": { features: ["Scorecard build from your loan history", "Calibration to PD bands used by IFRS 9", "Monitoring: PSI, Gini and override rates"], eta: "Q2 2027" },
  ifrs17: { features: ["GMM, PAA and VFA measurement", "CSM roll-forward by portfolio and cohort", "IFRS 17 disclosures and journals"], eta: "Q3 2027" },
} as const;
// GET /api/entitlements/services/:id + /api/waitlist?service=:id
export const getSoonProduct = async (id: string) => {
  const prod = products.find((x) => x.id === id && x.state === "soon");
  return prod && id in soon ? { product: prod, ...soon[id as keyof typeof soon], me: p.aline } : null;
};
