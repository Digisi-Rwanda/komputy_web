// New-run wizard, P19-P23: one loan book (60 loans, 41 customers) from which LGD coverage, the EAD rundown,
// reconciliation, review and compute all derive, so every total matches across screens.
// Self-check: `npx tsx lib/app/fx/wizard.test.ts`.
import * as f from "../fixtures.ts";

export const RUN_ID = "RUN-0143";
export const TOTAL_OUTSTANDING = 88_061_420.35;
export const ECL_BEFORE_CAP = 4_212_906.18;
export const ECL_TOTAL = 4_198_377.62; // after the 2-loan cap

const SEGS = ["Corporate", "Retail", "SME", "Mortgage"] as const;
export type Segment = (typeof SEGS)[number];
const CODE: Record<Segment, string> = { Corporate: "COR", Retail: "RET", SME: "SME", Mortgage: "MTG" };
const BASE: Record<Segment, number> = { Corporate: 3_400_000, Retail: 180_000, SME: 1_050_000, Mortgage: 1_600_000 };
export type Cover = "full" | "partial" | "none";
const TYPES = f.collateral.map((c) => ({ type: c.type, haircut: c.haircut / 100, years: c.years }));
const r2 = (v: number) => Math.round(v * 100) / 100;

// Customers: 15 fully covered (7 with 2 loans), 12 partial (6 with 2), 14 unsecured (6 with 2) → 41 customers, 60 loans.
const PLAN: [Cover, number, number][] = [["full", 7, 8], ["partial", 6, 6], ["none", 6, 8]];
type Cust = { id: string; cover: Cover; segment: Segment; loans: number; type: (typeof TYPES)[number] | null; weight: number };
const custs: Cust[] = [];
PLAN.forEach(([cover, pairs, singles]) => {
  for (let k = 0; k < pairs + singles; k++) {
    const n = custs.length;
    custs.push({
      id: `CUST-${String(n + 1).padStart(4, "0")}`, cover, segment: SEGS[n % 4], loans: k < pairs ? 2 : 1,
      type: cover === "none" ? null : TYPES[(n + k) % 4], weight: 0.55 + ((n * 37) % 90) / 100,
    });
  }
});

type Raw = { cust: Cust; segment: Segment; outstanding: number; fixed?: number; arrears: number };
const raws: Raw[] = custs.flatMap((c) =>
  Array.from({ length: c.loans }, (_, j) => ({ cust: c, segment: c.segment, outstanding: BASE[c.segment] * c.weight * (j ? 0.7 : 1.1), arrears: 0 })),
);
// The two capped loans (P20): unsecured single-loan SME and Retail customers in Stage 3 whose ECL includes unpaid interest.
const cappedA = raws.find((r) => r.cust.cover === "none" && r.cust.loans === 1 && r.segment === "SME")!;
const cappedB = raws.find((r) => r.cust.cover === "none" && r.cust.loans === 1 && r.segment === "Retail")!;
Object.assign(cappedA, { fixed: 498_351.84, arrears: 12_000 });
Object.assign(cappedB, { fixed: 36_471.44, arrears: 2_528.56 });

// Scale each coverage class to the LGD coverage split (fully 28.1M, partial 39.6M, unsecured the rest).
const target: Record<Cover, number> = { full: 28_100_000, partial: 39_600_000, none: r2(TOTAL_OUTSTANDING - 67_700_000) };
(["full", "partial", "none"] as Cover[]).forEach((cv) => {
  const rows = raws.filter((r) => r.cust.cover === cv);
  const free = rows.filter((r) => r.fixed == null);
  const pinned = rows.reduce((s, r) => s + (r.fixed ?? 0), 0);
  const k = (target[cv] - pinned) / free.reduce((s, r) => s + r.outstanding, 0);
  rows.forEach((r) => (r.outstanding = r.fixed ?? r2(r.outstanding * k)));
  const diff = r2(target[cv] - rows.reduce((s, r) => s + r.outstanding, 0));
  free[0].outstanding = r2(free[0].outstanding + diff);
});

// Order like the register: segment, then customer; number IDs within segment.
raws.sort((a, b) => SEGS.indexOf(a.segment) - SEGS.indexOf(b.segment) || a.cust.id.localeCompare(b.cust.id));
const seq: Partial<Record<Segment, number>> = {};

// Partial customers: coverage 12-70%, scaled so discounted collateral totals 37.38M (= LGD tab).
const DISCOUNTED_TOTAL = f.collateralCoverage.discounted;
const partialCov = new Map(custs.filter((c) => c.cover === "partial").map((c, i) => [c.id, 0.12 + ((i * 29) % 58) / 100]));
const partialRaw = raws.filter((r) => r.cust.cover === "partial").reduce((s, r) => s + r.outstanding * partialCov.get(r.cust.id)!, 0);
const covK = (DISCOUNTED_TOTAL - target.full) / partialRaw;

export type Loan = {
  id: string; customer: string; segment: Segment; outstanding: number; customerExposure: number; proportion: number;
  cover: Cover; collateralType: string | null; haircut: number; years: number; customerCollateral: number;
  allocated: number; afterHaircut: number; discountFactor: number; discountedRaw: number; discounted: number; coverage: number;
  eir: number; months: number; stage: 1 | 2 | 3; arrears: number; lgd: number;
};
export const loans: Loan[] = raws.map((r, i) => {
  const n = (seq[r.segment] = (seq[r.segment] ?? 0) + 1);
  const c = r.cust;
  const exposure = r2(raws.filter((x) => x.cust === c).reduce((s, x) => s + x.outstanding, 0));
  const proportion = r.outstanding / exposure;
  const eir = 0.09 + ((i * 13) % 8) / 100 + 0.004;
  const t = c.type ?? { type: null, haircut: 0, years: 0 };
  const df = Math.pow(1 + eir, -t.years);
  // Customer collateral sized so the loan's discounted share hits the coverage we want (fully covered = 125%, then capped).
  const want = c.cover === "full" ? 1.25 : c.cover === "partial" ? partialCov.get(c.id)! * covK : 0;
  const customerCollateral = c.cover === "none" ? 0 : Math.round((want * exposure) / ((1 - t.haircut) * df) / 100) * 100;
  const allocated = proportion * customerCollateral;
  const afterHaircut = allocated * (1 - t.haircut);
  const discountedRaw = afterHaircut * df;
  const discounted = r2(Math.min(r.outstanding, discountedRaw));
  const stage = r === cappedA || r === cappedB || i === 41 ? 3 : i % 6 === 3 ? 2 : 1;
  return {
    id: `LN-2025-${CODE[r.segment]}-${String(n).padStart(3, "0")}`, customer: c.id, segment: r.segment, outstanding: r.outstanding,
    customerExposure: exposure, proportion, cover: c.cover, collateralType: t.type, haircut: t.haircut, years: t.years, customerCollateral,
    allocated, afterHaircut, discountFactor: df, discountedRaw, discounted, coverage: discounted / r.outstanding,
    eir, months: 6 + ((i * 7) % 43), stage, arrears: r.arrears, lgd: 1 - discounted / r.outstanding,
  };
});
// Round-off from the partial scaling lands on the biggest partial loan so the discounted total is exact.
{
  const p = loans.filter((l) => l.cover === "partial").sort((a, b) => b.outstanding - a.outstanding)[0];
  p.discounted = r2(p.discounted + DISCOUNTED_TOTAL - loans.reduce((s, l) => s + l.discounted, 0));
  p.coverage = p.discounted / p.outstanding;
  p.lgd = 1 - p.coverage;
}

/* ---------- EAD rundown (steps 3-10) ---------- */

export type Month = { m: number; date: string; opening: number; accrued: number; repayment: number; ead: number; mpd: number; cpd: number; lgd: number; loss: number; ecl: number };
const monthEnd = (m: number) => new Date(Date.UTC(2026, 12 + m, 0)); // M00 = 31 Dec 2026
const fmtD = (d: Date) => d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
const basePd = (l: Loan, m: number) => (l.stage === 1 ? 0.0039 : 0.0145) * (1 + 0.012 * m);

function rundown(l: Loan, k: number): Month[] {
  const rm = l.eir / 12;
  const rows: Month[] = [{ m: 0, date: fmtD(monthEnd(0)), opening: l.outstanding, accrued: 0, repayment: 0, ead: l.outstanding, mpd: 0, cpd: 0, lgd: l.lgd, loss: 0, ecl: 0 }];
  if (l.stage === 3) {
    // Stage 3: defaulted now; EAD is outstanding plus unpaid interest, PD = 100%.
    const ead = l.outstanding + l.arrears;
    rows[0] = { ...rows[0], accrued: l.arrears, ead, mpd: 1, cpd: 1, loss: r2(ead * l.lgd), ecl: r2(ead * l.lgd) };
    return rows;
  }
  const pay = (l.outstanding * rm) / (1 - Math.pow(1 + rm, -l.months));
  const horizon = l.stage === 1 ? Math.min(12, l.months) : l.months;
  let open = l.outstanding, cpd = 0;
  for (let m = 1; m <= l.months; m++) {
    const accrued = open * rm, ead = open + accrued;
    const mpd = m <= horizon ? basePd(l, m) * k : 0;
    cpd += mpd;
    const loss = ead * mpd * l.lgd;
    rows.push({ m, date: fmtD(monthEnd(m)), opening: open, accrued, repayment: pay, ead, mpd, cpd, lgd: l.lgd, loss, ecl: r2(loss / Math.pow(1 + rm, m)) });
    open = Math.max(0, ead - pay);
  }
  return rows;
}
// Scale marginal PDs so the book's ECL before cap is exactly ECL_BEFORE_CAP (Stage 3 is fixed at PD 100%).
const sum = (rows: Month[]) => rows.reduce((s, r) => s + r.ecl, 0);
const s3 = loans.filter((l) => l.stage === 3).reduce((s, l) => s + sum(rundown(l, 1)), 0);
const s12 = loans.filter((l) => l.stage !== 3).reduce((s, l) => s + rundown(l, 1).reduce((a, r) => a + r.loss / Math.pow(1 + l.eir / 12, r.m), 0), 0);
const PD_K = (ECL_BEFORE_CAP - s3) / s12;
const schedules = new Map(loans.map((l) => [l.id, rundown(l, PD_K)]));
{
  // Cent round-off goes to the M01 row of the largest Stage 1 loan.
  const big = loans.filter((l) => l.stage === 1).sort((a, b) => b.outstanding - a.outstanding)[0];
  const diff = r2(ECL_BEFORE_CAP - [...schedules.values()].reduce((s, r) => s + sum(r), 0));
  schedules.get(big.id)![1].ecl = r2(schedules.get(big.id)![1].ecl + diff);
}
export const loanSchedule = (id: string) => schedules.get(id) ?? [];
export const loanEclBeforeCap = (id: string) => r2(sum(loanSchedule(id)));
export const loanEcl = (id: string) => {
  const l = loans.find((x) => x.id === id)!;
  return Math.min(l.outstanding, loanEclBeforeCap(id));
};
export const capped = loans
  .filter((l) => loanEclBeforeCap(l.id) > l.outstanding)
  .map((l) => ({ loan: l, before: loanEclBeforeCap(l.id), removed: r2(loanEclBeforeCap(l.id) - l.outstanding) }));

/* ---------- Totals, checks, exceptions ---------- */

export const lgdSplit = (["full", "partial", "none"] as Cover[]).map((c) => loans.filter((l) => l.cover === c).length);
export const monthlyRows = loans.reduce((s, l) => s + loanSchedule(l.id).length - 1, 0);
export const customers = new Set(loans.map((l) => l.customer)).size;
export const collateralTotal = f.collateral.reduce((s, c) => s + c.value, 0);

export const eadFile = { name: "EAD_2025_03.xlsx", size: "14 KB", meta: "1 SHEET · 60 LOANS · 41 CUSTOMERS", columns: "Loan ID, Customer ID, Outstanding Amount, EIR, First Payment Date, Maturity Date, Repayment Frequency" };
export const eadMeta = { checked: "3 DEC 2026 08:52", job: "job_01HG4M_2R", reportingDate: "2026-12-31" };
const EAD_CHECKS: [string, string][] = [
  ["File readable", "One sheet named Loans, 60 rows."], ["Required columns present", "Loan ID, Customer ID, Outstanding Amount, EIR, First Payment Date, Maturity Date and Repayment Frequency found."],
  ["Amounts numeric", "Outstanding Amount is numeric and not negative on every row."], ["Dates parse", "First Payment and Maturity dates read as calendar dates."],
  ["No duplicate loans", "Each Loan ID appears once."], ["EIR in range", "Every EIR is between 0% and 60% a year."],
  ["Repayment frequency known", "Monthly on every row."], ["Reporting date matches run", "31 Dec 2026 matches the run details."],
  ["Maturity after first payment", "Every loan matures after its first payment date."], ["Maturity after reporting date", "No loan has matured before 31 Dec 2026."],
  ["Loans match PD history", "All 60 loans appear in the PD files."], ["Loans match LGD file", "All 60 loans appear in the collateral register."],
  ["Customers match LGD file", "All 41 customers link to the same loans as in LGD."], ["Segments known", "Every segment matches setup."],
  ["Stage present for every loan", "Each loan has a stage from the latest PD month."], ["Schedule builds", `Every loan has a monthly schedule to maturity (${0} rows).`],
  ["Balance reaches zero", "Every amortising schedule closes at maturity within 1.00."], ["Marginal PD join", "Every schedule month finds a marginal PD for its stage and segment."],
  ["LGD join", "Every loan finds its LGD from the collateral step."], ["Discounting", "Every month is discounted at the loan's monthly EIR."],
  ["ECL within limits", "0 ≤ ECL ≤ outstanding for every loan after cap."],
];
export const eadChecks = EAD_CHECKS.map(([title, body], i) => ({
  code: `EA-${String(i + 1).padStart(2, "0")}`, title, state: "pass" as const,
  body: i === 15 ? `Every loan has a monthly schedule to maturity (${monthlyRows.toLocaleString("en-US")} rows).` : body,
}));

const discountedSum = loans.reduce((s, l) => s + l.discounted, 0);
const removed = r2(capped.reduce((s, c) => s + c.removed, 0));
export const reconciliation = [
  { title: "Loan count", rule: "Exposure rows = loan summary loans + excluded rows", value: `${loans.length} = ${loans.length} + 0` },
  { title: "Outstanding amount", rule: "Σ exposure outstanding = Σ loan summary outstanding", value: `${money(TOTAL_OUTSTANDING)} = ${money(loans.reduce((s, l) => s + l.outstanding, 0))}` },
  { title: "Row detail coverage", rule: "Every loan has a row detail for each month to maturity", value: `${loans.length} loans · ${monthlyRows.toLocaleString("en-US")} monthly rows` },
  { title: "Collateral allocation", rule: "Σ discounted collateral = Σ customer discounted collateral", value: `${money(discountedSum)} = ${money(DISCOUNTED_TOTAL)}` },
  { title: "ECL build-up", rule: "Σ row detail discounted ECL = Σ ECL before cap", value: `${money(ECL_BEFORE_CAP)} = ${money(loans.reduce((s, l) => s + loanEclBeforeCap(l.id), 0))}` },
  { title: "Summary totals", rule: "Σ loan summary ECL = reported total ECL", value: `${money(loans.reduce((s, l) => s + loanEcl(l.id), 0))} = ${money(ECL_TOTAL)}` },
  { title: "ECL limits", rule: "0 ≤ ECL ≤ outstanding for every loan, after cap", value: `${capped.length} loans capped · ${money(removed)} removed` },
];
export const exceptionGroups = [
  { key: "input", label: "Input validation", count: f.lgdChecks.exceptions, color: "blue" },
  { key: "cap", label: "ECL cap", count: capped.length, color: "s2" },
  { key: "pd", label: "PD match", count: 0, color: "off" },
  { key: "recon", label: "Reconciliation", count: 0, color: "off" },
] as const;
export const exceptionsTotal = exceptionGroups.reduce((s, g) => s + g.count, 0);
export const exceptionRows = [
  ...capped.map((c) => ({ group: "cap" as const, dataset: "EAD", loan: c.loan.id, customer: c.loan.customer, field: "ECL", value: money(c.before), issue: `ECL above outstanding ${money(c.loan.outstanding)}`, action: "Capped at outstanding" })),
  ...f.lgdExceptions.map((e) => ({ group: "input" as const, dataset: "LGD", loan: e.loan, customer: e.customer, field: "Collateral", value: "-", issue: e.issue, action: e.issue.split("; ")[1] ?? "Kept" })),
];

function money(v: number) {
  return v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/* ---------- Review + compute ---------- */

const pdChecks = f.pdFormatChecks + f.pdBusinessChecks.filter((c) => c.state === "pass").length;
export const review = {
  checkedAt: "3 DEC 2026 08:52",
  pd: { files: f.pdFiles.slice(0, 2).map((x, i) => ({ name: x.name, hash: ["4d42…3ae6", "91c0…7b12"][i] })), rows: 236, loans: 60, segments: f.newRun.segments.length, period: "Jan - Apr 2025 · 4 months", warnings: f.pdBusinessChecks.filter((c) => c.state === "review").map((c) => c.code), passed: pdChecks },
  lgd: { file: { name: f.lgdFile.name, hash: "0be7…c9d4" }, loans: 60, customers, types: f.collateral.length, collateral: collateralTotal, discounted: DISCOUNTED_TOTAL, warnings: ["LG-14"], passed: f.lgdChecks.passed },
  ead: { file: { name: eadFile.name, hash: "7e5a…02f1" }, loans: loans.length, outstanding: TOTAL_OUTSTANDING, reportingDate: "31 Dec 2026", passed: eadChecks.length, recon: `${reconciliation.length} / ${reconciliation.length}` },
  estimate: { ecl: ECL_TOTAL, loans: loans.length, coverage: (ECL_TOTAL / TOTAL_OUTSTANDING) * 100, exposure: TOTAL_OUTSTANDING },
  settings: { ...f.newRun, engine: f.engine, preparedBy: f.people.aline.name },
};

export const compute = {
  runId: RUN_ID, startedAt: "3 DEC 2026 08:55", by: f.people.aline.name, reviewer: f.people.jean.name, job: "job_01HGSA_3K", inputs: "sha256 4d42…3ae6",
  engines: [
    { name: "PD engine", sub: "Transition matrices · 299 monthly powers · 4 segments", secs: 21 },
    { name: "LGD engine", sub: `Discounting collateral · cure rates · ${customers} customers`, secs: 37 },
    { name: "EAD engine", sub: `Forward rundown · expected balances · ${loans.length} loans`, secs: 48 },
    { name: "ECL assembly", sub: `PD × LGD × EAD · discounting to today · reconciliation ${reconciliation.length} checks`, secs: 22 },
  ],
  failure: {
    at: 2, secs: 66, stoppedAt: "Stopped at loan 23 of 60", job: "job_01HG4K_7Q", when: "3 DEC 2026 08:56", message: f.failedRun.message,
    affected: loans.filter((l) => l.segment !== "Corporate").slice(0, 14).map((l, i) => ({ loan: l.id, first: fmtD(monthEnd(1 + (i % 3))), maturity: fmtD(monthEnd(i % 2 ? 0 : -1)) })),
  },
};

/* ---------- Getters (one per screen) ---------- */

export const getLgdWalk = async () => ({ loans, split: lgdSplit, customers }); // GET /api/ecl/runs/:id/lgd/loans (+ /loans/:loanId/steps)
export const getEad = async () => ({
  file: eadFile, meta: eadMeta, checks: eadChecks, reconciliation, exceptionGroups, exceptionsTotal, exceptionRows, capped,
  loans: loans.map((l) => ({ ...l, ecl: loanEcl(l.id) })), schedules: Object.fromEntries(loans.map((l) => [l.id, loanSchedule(l.id)])),
}); // GET /api/ecl/runs/:id/validation-jobs/:jobId (EAD) + /api/ecl/runs/:id/ead/loans/:loanId/steps
export const getReview = async () => ({ review, exceptionGroups, exceptionsTotal, coverage: f.collateralCoverage, quota: f.quota }); // GET /api/ecl/runs/:id/review
export const getCompute = async () => ({ compute, ecl: ECL_TOTAL, outstanding: TOTAL_OUTSTANDING, loans: loans.length }); // GET /api/ecl/runs/:id/compute-jobs/:jobId (poll)
