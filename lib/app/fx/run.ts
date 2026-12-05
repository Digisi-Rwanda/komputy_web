// Run detail + results explorer (P24-P30, P43/P44). RUN-0143 Dec 2026 month end, built so every split sums to the run totals:
// segment × stage cells are fixed below; loans split each cell in cents (remainder to the last loan), so loans → segments → stages → run all reconcile.
import { people, pdMatrix, pdPowers, pdLoanRows, runs, collateral, newRun, engine, type Run, type Stage } from "../fixtures.ts";

const p = people;
export const SEGMENTS = ["Corporate", "SME", "Retail", "Mortgage"] as const;
export type Segment = (typeof SEGMENTS)[number];
const CODE: Record<Segment, string> = { Corporate: "COR", SME: "SME", Retail: "RET", Mortgage: "MOR" };
export const segmentSlug = (s: Segment) => s.toLowerCase();
export const segmentFromSlug = (slug: string) => SEGMENTS.find((s) => segmentSlug(s) === slug.toLowerCase());

export const run143 = {
  id: "RUN-0143", name: "Dec 2026 month end", status: "needs_review" as const, reportingDate: "31 Dec 2026", currency: "USD",
  engine: engine.version, computedAt: "3 Dec 2026 08:57", duration: "2 min 41 s", submittedAt: "3 Dec 2026 09:02", submittedAgo: "12 min ago",
  preparer: p.aline, reviewer: p.jean, note: "Please check SME stage 3 movement",
  total: 4198377.62, outstanding: 88061420.35, loans: 60, customers: 41,
  capped: { loans: 2, removed: 14528.56 }, reconciliation: { passed: 7, total: 7 },
  prior: { id: "RUN-0142", name: "Q3 2026 provisioning", total: 12846210.55, status: "signed_off" as const },
};
export const STAGE_LABEL = { 1: "Performing", 2: "SICR", 3: "Credit impaired" } as const;

type CellSpec = { n: number; ecl: number; out: number; fixed?: { ecl: number; out: number; preCap: number }[] };
// [segment][stage 1,2,3]; row sums = segment totals, column sums = stage totals (checked in run.test.ts).
const CELLS: Record<Segment, [CellSpec, CellSpec, CellSpec]> = {
  Corporate: [{ n: 11, ecl: 1439034.24, out: 38848750 }, { n: 5, ecl: 607610.63, out: 7101250 }, { n: 2, ecl: 163805.31, out: 2660000 }],
  SME: [{ n: 10, ecl: 648214.07, out: 13020000 }, { n: 3, ecl: 190000, out: 2400000 }, { n: 3, ecl: 260000, out: 2100000, fixed: [{ ecl: 98351.84, out: 98351.84, preCap: 110880.4 }] }],
  Retail: [{ n: 14, ecl: 382331.93, out: 7740000 }, { n: 3, ecl: 150000, out: 1500000, fixed: [{ ecl: 37000, out: 37000, preCap: 39000 }] }, { n: 1, ecl: 80000, out: 600000 }],
  Mortgage: [{ n: 6, ecl: 217381.44, out: 10791420.35 }, { n: 2, ecl: 60000, out: 1300000 }, { n: 0, ecl: 0, out: 0 }],
};
const PRIOR_PTS: Record<Segment, number | null> = { Corporate: 0.4, SME: 1.1, Retail: -0.2, Mortgage: null };

const cents = (v: number) => Math.round(v * 100);
/** Split `total` across weights in cents; the last share takes the remainder so the parts sum exactly. */
export function splitCents(total: number, w: number[]) {
  const t = cents(total), sw = w.reduce((a, b) => a + b, 0);
  const parts = w.map((x) => Math.floor((t * x) / sw));
  parts[parts.length - 1] += t - parts.reduce((a, b) => a + b, 0);
  return parts.map((c) => c / 100);
}

export type Loan = {
  id: string; segment: Segment; stage: Stage; customer: string; outstanding: number; ecl: number;
  pd: number; lgd: number; eir: number; collateral: number; maturity: string; months: number; preCap?: number;
};

export const loans: Loan[] = (() => {
  const out: Loan[] = [];
  let g = 0;
  for (const seg of SEGMENTS) {
    const n = CELLS[seg].reduce((a, c) => a + c.n, 0);
    let k = 0;
    CELLS[seg].forEach((c, si) => {
      if (!c.n) return;
      const fixed = c.fixed ?? [];
      const free = c.n - fixed.length;
      const fe = fixed.reduce((a, f) => a + f.ecl, 0), fo = fixed.reduce((a, f) => a + f.out, 0);
      const we = Array.from({ length: free }, (_, j) => 1 + (((g + j) * 7919) % 1000) / 600);
      const wo = Array.from({ length: free }, (_, j) => 1 + (((g + j) * 104729) % 1000) / 500);
      const eclParts = [...splitCents(c.ecl - fe, we), ...fixed.map((f) => f.ecl)];
      const outParts = [...splitCents(c.out - fo, wo), ...fixed.map((f) => f.out)];
      for (let j = 0; j < c.n; j++, k++, g++) {
        const stage = (si + 1) as Stage;
        const ecl = eclParts[j], outstanding = outParts[j];
        const capped = j >= free;
        const lgd = capped ? 1 : stage === 3 ? ecl / outstanding : 0.3 + ((g * 37) % 50) / 100;
        const months = 12 + ((g * 13) % 25);
        out.push({
          id: `LN-2025-${CODE[seg]}-${String(((k * 7) % n) + 1).padStart(3, "0")}`, segment: seg, stage,
          customer: `CUST-${String(((g * 17) % 41) + 1).padStart(4, "0")}`, outstanding, ecl,
          pd: stage === 3 || capped ? 1 : ecl / (lgd * outstanding), lgd, eir: 0.1 + ((g * 11) % 41) / 1000,
          collateral: lgd > 0.6 ? 0 : Math.round(outstanding * (1 - lgd) * 1.3), months,
          maturity: `${["31 Jan", "28 Feb", "31 Mar", "30 Apr", "31 May", "30 Jun", "31 Jul", "31 Aug", "30 Sep", "31 Oct", "30 Nov", "31 Dec"][(months - 1) % 12]} ${2026 + Math.ceil(months / 12)}`,
          preCap: j >= free ? fixed[j - free].preCap : undefined,
        });
      }
    });
  }
  return out;
})();

const sum = (xs: Loan[], k: "ecl" | "outstanding") => Math.round(xs.reduce((a, l) => a + cents(l[k]), 0)) / 100;
export type Totals = { ecl: number; outstanding: number; loans: number; coverage: number };
export const totalsOf = (xs: Loan[]): Totals => {
  const ecl = sum(xs, "ecl"), outstanding = sum(xs, "outstanding");
  return { ecl, outstanding, loans: xs.length, coverage: outstanding ? ecl / outstanding : 0 };
};
export const stageTotals = (xs: Loan[]) => ([1, 2, 3] as Stage[]).map((s) => ({ stage: s, label: STAGE_LABEL[s], ...totalsOf(xs.filter((l) => l.stage === s)) }));
export const segmentRows = (xs: Loan[]) =>
  SEGMENTS.map((s) => {
    const ls = xs.filter((l) => l.segment === s);
    return { segment: s, slug: segmentSlug(s), ...totalsOf(ls), deltaPts: PRIOR_PTS[s], mix: stageTotals(ls).map((t) => t.outstanding) as [number, number, number] };
  });

/** Monthly rundown M00-M(h): 12 months for Stage 1, lifetime (to maturity) for Stage 2 and 3. Marginal-PD shape comes from
 *  the PD step's matrix powers (pdPowers, Stage 1 or 2 row), scaled so Σ discounted ECL equals the loan's ECL exactly. */
export function rundown(l: Loan) {
  const h = l.stage === 1 ? 12 : l.months;
  const from = l.stage === 1 ? 0 : 1;
  const s3 = (t: number) => (t <= 0 ? 0 : pdPowers[t - 1][from][2]);
  const rows = Array.from({ length: h + 1 }, (_, t) => {
    const ead = l.outstanding * Math.max(0, 1 - t / (l.months + 1));
    const m = t === 0 ? 0 : Math.max(1e-6, s3(t) - s3(t - 1));
    return { t, ead, m, raw: ead * m * l.lgd * Math.pow(1 + l.eir, -t / 12) };
  });
  const k = l.ecl / rows.reduce((a, r) => a + r.raw, 0);
  const ecls = splitCents(l.ecl, rows.map((r) => r.raw || 1e-12));
  let cum = 0;
  return rows.map((r, i) => {
    const marginal = r.m * k; // ecl_t = EAD_t × (m_t·k) × LGD × DF_t
    cum += marginal;
    return { month: `M${String(r.t).padStart(2, "0")}`, ead: r.ead, marginal, cumulative: cum, ecl: i === 0 ? 0 : ecls[i] };
  });
}

// PD transition matrices by segment (observed Jan-Apr 2025). Corporate is the PD step's own matrix.
type M = { from: string; cells: [number, number, number][] }[];
const mk = (rows: number[][], amt: number[][], n: number[][]): M =>
  ["Stage 1", "Stage 2", "Stage 3"].map((from, i) => ({ from, cells: rows[i].map((v, j) => [v, amt[i][j], n[i][j]] as [number, number, number]) }));
export const pdMatrices: Record<Segment, { rows: M; cureRate: number; loansObserved: number; months: number; flag?: string }> = {
  Corporate: { rows: pdMatrix.rows as M, cureRate: pdMatrix.cureRate, loansObserved: pdMatrix.loansObserved, months: pdMatrix.months, flag: "EC-16" },
  SME: { rows: mk([[86.1, 9.8, 1.2, 2.9], [12.4, 52.3, 35.3, 0], [0, 0, 100, 0]], [[11.2, 1.3, 0.2, 0.4], [0.3, 1.3, 0.8, 0], [0, 0, 2.1, 0]], [[26, 3, 1, 1], [1, 2, 1, 0], [0, 0, 3, 0]]), cureRate: 12.4, loansObserved: 16, months: 4 },
  Retail: { rows: mk([[90.2, 6.1, 0.9, 2.8], [21.7, 58.9, 19.4, 0], [0, 0, 100, 0]], [[7.0, 0.5, 0.1, 0.2], [0.3, 0.9, 0.3, 0], [0, 0, 0.6, 0]], [[38, 3, 1, 2], [2, 6, 1, 0], [0, 0, 1, 0]]), cureRate: 21.7, loansObserved: 18, months: 4 },
  Mortgage: { rows: mk([[95.4, 3.2, 0, 1.4], [26.0, 74.0, 0, 0], [0, 0, 100, 0]], [[10.3, 0.4, 0, 0.2], [0.3, 1.0, 0, 0], [0, 0, 0, 0]], [[18, 1, 0, 1], [1, 2, 0, 0], [0, 0, 0, 0]]), cureRate: 26.0, loansObserved: 8, months: 4 },
};

// Exceptions: 35 input-validation rows (LGD, lowest value used) + 2 ECL caps = 37. Nothing here blocked the run.
export type Exception = {
  id: string; category: "input_validation" | "ecl_cap"; dataset: "LGD" | "EAD" | "PD"; loan: string | null; customer: string;
  field: string; value: string; issue: string; action: string; rows?: { row: number; loan: string; value: number }[]; effect: string; check: string;
};
const fmt0 = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 0 });
const fmt2 = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const ivCustomers = Array.from(new Set(loans.map((l) => l.customer)));
export const exceptions: Exception[] = [
  ...Array.from({ length: 35 }, (_, i): Exception => {
    const cust = ivCustomers[i];
    const ls = loans.filter((l) => l.customer === cust);
    const type = collateral[i % collateral.length].type;
    const hi = 200000 + ((i * 7919) % 900) * 1000;
    const vals = [i % 5 === 0 ? 0 : hi - 40000 - (i % 7) * 1000, hi];
    const unsecured = i === 34;
    return {
      id: `IV-${String(i + 1).padStart(4, "0")}`, category: "input_validation", dataset: "LGD", loan: null, customer: cust,
      field: unsecured ? "-" : type, value: unsecured ? "0" : `${fmt0(vals[0])} - ${fmt0(vals[1])}`,
      issue: unsecured ? "No collateral rows for this customer" : "Different values for this collateral type across loan rows",
      action: unsecured ? "Treated as unsecured" : "Lowest value used", check: "LG-14",
      rows: unsecured ? [] : [...ls, ls[0]].slice(0, Math.max(2, ls.length)).map((l, j) => ({ row: 12 + i * 2 + j, loan: l.id, value: vals[j % 2] })),
      effect: unsecured ? "LGD 100% before cure" : `ECL +${fmt2(((vals[1] - vals[0]) * 0.08) / 1.12)} vs using the highest value`,
    };
  }),
  ...loans.filter((l) => l.preCap).map((l, i): Exception => ({
    id: `CAP-${String(i + 1).padStart(4, "0")}`, category: "ecl_cap", dataset: "EAD", loan: l.id, customer: l.customer, field: "ECL",
    value: fmt2(l.preCap!), issue: `ECL above outstanding ${fmt2(l.outstanding)}`, action: "Capped at outstanding", check: "ENG-CAP",
    effect: `ECL −${fmt2(l.preCap! - l.ecl)}`,
  })),
];
export const EXCEPTION_LABEL = { input_validation: "Input validation", ecl_cap: "ECL cap", pd_match: "PD match", reconciliation: "Reconciliation" } as const;

export const reviewHistory = [
  { title: "Computed by Aline Mugisha", sub: "3 Dec 08:57 · Engine v1.3.0 · 2 min 41 s", tone: "done" },
  { title: "3 warnings accepted", sub: "3 Dec 08:54 · EC-16, EC-17, LG-14", tone: "done" },
  { title: "Submitted for review by Aline Mugisha", sub: "3 Dec 09:02", note: run143.note, tone: "current" },
  { title: "Waiting for Jean Habimana's sign off", sub: "Reviewer", tone: "todo" },
] as const;
export const comments = [
  { by: p.jean, at: "09:10", text: "SME stage 3 coverage is 6.27%. Is LN-2025-SME-004 the capped loan?", link: "LN-2025-SME-004" },
  { by: p.aline, at: "09:12", text: "Yes, it was capped at outstanding (14,528.56 removed across 2 loans). It's in Exceptions → ECL cap." },
];

export const inputFiles = [
  { kind: "PD", name: "PD_2025_Jan_Feb.xlsx", meta: "8 KB · 1 sheet · 120 rows", warn: "EC-16", sha: "4d42…3ae6" },
  { kind: "PD", name: "PD_2025_Mar_Apr.xlsx", meta: "8.3 KB · 1 sheet · 116 rows", warn: "EC-17", sha: "91c0…7b12" },
  { kind: "LGD", name: "LGD_2025_03.xlsx", meta: "9 KB · 1 sheet · 60 rows", warn: "LG-14", sha: "0be7…c9d4" },
  { kind: "EAD", name: "EAD_2025_03.xlsx", meta: "14 KB · 1 sheet · 60 rows", warn: null, sha: "7e5a…02f1" },
];
export const methodology = {
  engine: engine.version, released: engine.released, spec: "ECL Calculation Specification v1.0",
  summary: "Stage 1 → 3 transitions fold into Stage 2; Stage 3 is absorbing. ECL capped at outstanding.",
  thresholds: [["Cure band", "2.0 - 90.0%"], ["Offbooks spike", "≤ 10 pts"], ["Min history", "3 months"], ["ECL cap", "At outstanding"]],
  thresholdsVersion: newRun.thresholds.version, segments: SEGMENTS.join(" · "),
  haircuts: collateral.map((c) => [c.type, `${c.haircut.toFixed(1)}% / ${c.years.toFixed(2)} y`]),
};
export const audit = [
  ["AM", "Created run", "Dec 2026 month end", "3 Dec 08:41"], ["AM", "Uploaded PD (2 files)", "236 rows", "3 Dec 08:44"],
  ["SY", "Validated PD", "14 passed · 2 to review", "3 Dec 08:47"], ["AM", "Accepted 2 PD warnings", "EC-16, EC-17", "3 Dec 08:48"],
  ["AM", "Uploaded LGD", "accepted 1 warning (LG-14)", "3 Dec 08:50"], ["AM", "Uploaded EAD", "21 passed", "3 Dec 08:52"],
  ["SY", "Computed", "engine v1.3.0 · 2 min 41 s", "3 Dec 08:57"], ["AM", "Submitted for review", "to Jean Habimana", "3 Dec 09:02"],
  ["JH", "Commented", "“SME stage 3 coverage is 6.27%…”", "3 Dec 09:10"], ["AM", "Replied", "capped loan explained", "3 Dec 09:12"],
  ["JH", "Opened sign-off", "awaiting authenticator code", "3 Dec 09:14"],
].map(([who, action, sub, at], i) => ({ id: `evt_01HG4M_${i + 1}`, who, action, sub, at }));

// The list row for RUN-0143 (prepended in getRuns).
export const run143Row: Run = {
  id: run143.id, name: run143.name, reportingDate: run143.reportingDate, status: "needs_review", author: p.aline, loans: 60,
  totalEcl: run143.total, deltaPct: null, engine: run143.engine, updated: "today 09:02",
  stages: { s1: 2686961.68, s2: 1007610.63, s3: 503805.31 },
};

export const reconciliation = [
  ["RC-01", "Loans in = loans out", "60 loans in the EAD file, 60 in results."],
  ["RC-02", "Outstanding ties to EAD file", "88,061,420.35 in both."],
  ["RC-03", "Segments sum to total", "4 segments sum to 4,198,377.62."],
  ["RC-04", "Stages sum to total", "Stage 1 + 2 + 3 = 4,198,377.62."],
  ["RC-05", "Loans sum to segments", "Every loan rolls up to exactly one segment."],
  ["RC-06", "ECL ≤ outstanding", "2 loans capped; 14,528.56 removed."],
  ["RC-07", "Reproducible", "Re-run on the locked inputs gives the same total to the cent."],
].map(([code, title, body]) => ({ code, title, body, status: "pass" as const }));
export const outputs = [
  { name: "RUN-0143_results.xlsx", meta: "Loan, segment and stage results · 4 sheets", ready: true },
  { name: "RUN-0143_pd_term_structure.xlsx", meta: "Marginal and cumulative PD by segment", ready: true },
  { name: "RUN-0143_workbooks.zip", meta: "PD / LGD / EAD step workbooks", ready: true },
  { name: "RUN-0143_board_pack.pdf", meta: "Generated after sign-off", ready: false },
  { name: "RUN-0143_journals.csv", meta: "Provision journals · generated after sign-off", ready: false },
];

/* ---------- getters ---------- */
export const hasDetail = (id: string) => id === run143.id;
export const getRunHeader = async (id: string) => (id === run143.id ? run143Row : runs.find((r) => r.id === id) ?? null); // GET /api/ecl/runs/:id
export const getRunSummary = async () => ({ run: run143, stages: stageTotals(loans), segments: segmentRows(loans), history: reviewHistory, comments, exceptions: exceptions.length, capped: loans.filter((l) => l.preCap).map((l) => ({ segment: l.segment, removed: l.preCap! - l.ecl })) }); // GET /api/ecl/runs/:id/summary + /review
export const getResults = async () => ({ run: run143, loans, exceptions: exceptions.length }); // GET /api/ecl/runs/:id/results?segment=&stage=&min_ecl=
export const getSegment = async (slug: string) => { const s = segmentFromSlug(slug); return s ? { run: run143, segment: s, loans: loans.filter((l) => l.segment === s), matrix: pdMatrices[s], deltaPts: PRIOR_PTS[s], pdHistory: pdLoanRows.filter((r) => r.segment === s) } : null; }; // GET /api/ecl/runs/:id/results/segments/:segment
export const getLoan = async (id: string) => { const l = loans.find((x) => x.id === id); if (!l) return null; const seg = loans.filter((x) => x.segment === l.segment).sort((a, b) => a.id.localeCompare(b.id)); return { run: run143, loan: l, rundown: rundown(l), segment: totalsOf(seg), siblings: seg.map((x) => x.id) }; }; // GET /api/ecl/runs/:id/results/loans/:loanId
export const getExceptions = async () => ({ run: run143, items: exceptions }); // GET /api/ecl/runs/:id/exceptions
export const getAudit = async () => ({ run: run143, files: inputFiles, methodology, events: audit, reconciliation, outputs }); // GET /api/ecl/runs/:id/inputs + /methodology + /audit
