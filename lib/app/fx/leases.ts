// IFRS 16 lease fixtures (P35-P39). One story: Kivu Commercial Bank, plan 8 active of 10, Nov 2026 close at 18/24 batches.
// Schedules are generated, not typed, so opening + interest − payment = closing always holds (see leases.test.ts).
import { people } from "../fixtures.ts";

export type LeaseStatus = "approved" | "modified" | "expiring" | "pending" | "draft" | "terminated";
export type Lease = {
  code: string; name: string; counterparty: string; cls: "Property" | "Vehicle" | "Equipment";
  start: string; end: string; endYm: [number, number]; liability: number; rou: number; rate: number; status: LeaseStatus; active: boolean;
};

export const LEASE_TOTALS = { liability: 4214880, rou: 3877120, lastLiability: 4155900, lastRou: 3842300 };
export const plan = { active: 8, limit: 10 };
export const period = { label: "Nov 2026", long: "November 2026", step: 4, steps: 6, due: "5 Dec", daysLeft: 2 };
export const accessRestored = { req: "REQ-0201", by: people.aline.name, on: "3 Dec", leases: 8 };

const r2 = (n: number) => Math.round(n * 100) / 100;
const L = (code: string, name: string, counterparty: string, cls: Lease["cls"], start: string, end: string, endYm: [number, number], liability: number, rou: number, rate: number, status: LeaseStatus): Lease =>
  ({ code, name, counterparty, cls, start, end, endYm, liability, rou, rate, status, active: ["approved", "modified", "expiring"].includes(status) });

const others = [
  L("LSE-0061", "Branch office, Huye", "Southern Realty", "Property", "01 Apr 2024", "31 Mar 2030", [2030, 3], 486220.9, 441870.35, 10.25, "approved"),
  L("LSE-0064", "ATM site, Nyabugogo", "Kigali Retail Park", "Property", "01 Oct 2022", "30 Sep 2027", [2027, 9], 41880.06, 38410.0, 9.75, "approved"),
  L("LSE-0067", "Cash-in-transit vans (6)", "Rwanda Fleet Services", "Vehicle", "01 Jul 2025", "30 Jun 2029", [2029, 6], 612405.17, 560990.12, 11.0, "modified"),
  L("LSE-0071", "Branch office, Musanze", "Virunga Properties Ltd", "Property", "01 Apr 2022", "31 Mar 2027", [2027, 3], 96410.22, 88120.45, 9.5, "expiring"),
  L("LSE-0079", "Branch office, Rubavu", "Lake Kivu Estates", "Property", "01 Jan 2025", "31 Dec 2031", [2031, 12], 540118.4, 498870.6, 10.5, "approved"),
  L("LSE-0083", "Core banking servers", "Liquid Intelligent Tech", "Equipment", "01 Mar 2025", "28 Feb 2028", [2028, 2], 189905.1, 170311.0, 11.5, "approved"),
  L("LSE-0087", "Disaster recovery site", "BK TecHouse", "Property", "01 Dec 2026", "30 Nov 2031", [2031, 11], 143639.6, 118437.28, 10.5, "approved"),
];
const sum = (xs: number[]) => r2(xs.reduce((a, b) => a + b, 0));
// LSE-0058 is the balancing lease so the register always adds up to the plan totals.
const hq = L("LSE-0058", "Head office floors 1-3", "Kigali Heights Ltd", "Property", "01 Jan 2024", "31 Dec 2033", [2033, 12],
  r2(LEASE_TOTALS.liability - sum(others.map((l) => l.liability))), r2(LEASE_TOTALS.rou - sum(others.map((l) => l.rou))), 10.0, "approved");

export const leases: Lease[] = [
  hq, ...others.slice(0, 6), others[6],
  L("LSE-0091", "Head office floor 4", "Kigali Heights Ltd", "Property", "01 Jan 2027", "31 Dec 2033", [2033, 12], 702550.0, 702550.0, 10.5, "pending"),
  L("LSE-0092", "Branch office, Nyamata", "Bugesera Holdings", "Property", "01 Feb 2027", "31 Jan 2032", [2032, 1], 318400.0, 323900.0, 11.25, "draft"),
  L("LSE-0093", "Generator, Huye branch", "PowerGen Rwanda", "Equipment", "01 Jan 2027", "31 Dec 2029", [2029, 12], 54210.75, 54210.75, 11.0, "draft"),
  L("LSE-0049", "Branch office, Rusizi", "Kamembe Realty", "Property", "01 Jan 2021", "30 Jun 2026", [2026, 6], 0, 0, 9.5, "terminated"),
];

// ---- schedules ---------------------------------------------------------------
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** Month label i months after a start (y, m 1-based). */
export const monthLabel = (y: number, m: number, i: number, short = false) => {
  const t = y * 12 + (m - 1) + i;
  return `${MON[t % 12]} ${short ? String(Math.floor(t / 12)).slice(2) : Math.floor(t / 12)}`;
};
export const annuity = (pv: number, ratePct: number, n: number) => { const r = ratePct / 1200; return r2((pv * r) / (1 - (1 + r) ** -n)); };

export type Row = { period: string; opening: number; interest: number; payment: number; closing: number; dep: number; rouClosing: number };
/** Monthly, payments in arrears; the last payment and depreciation absorb rounding so both close at exactly 0. */
export function schedule(opening: number, rou: number, ratePct: number, n: number, from: [number, number] = [2026, 12]): Row[] {
  const pmt = annuity(opening, ratePct, n), dep = r2(rou / n), rows: Row[] = [];
  let o = opening, ro = rou;
  for (let i = 0; i < n; i++) {
    const interest = r2((o * ratePct) / 1200), last = i === n - 1;
    const payment = last ? r2(o + interest) : pmt, d = last ? ro : dep;
    const closing = r2(o + interest - payment), rc = r2(ro - d);
    rows.push({ period: monthLabel(from[0], from[1], i), opening: o, interest, payment, closing, dep: d, rouClosing: rc });
    o = closing; ro = rc;
  }
  return rows;
}
/** Months left from Dec 2026 (inclusive) to the lease end month. */
export const remaining = (l: Lease) => l.endYm[0] * 12 + l.endYm[1] - (2026 * 12 + 12) + 1;
export const leaseSchedule = (l: Lease) => schedule(l.liability, l.rou, l.rate, remaining(l));

/** Portfolio rundown: index 0 = Dec 2026 opening, then month-end balances. */
export function rundown(months = 36) {
  const act = leases.filter((l) => l.active).map(leaseSchedule);
  return Array.from({ length: months + 1 }, (_, i) => ({
    label: monthLabel(2026, 12, i, true),
    liability: sum(act.map((s) => (i === 0 ? s[0].opening : s[i - 1]?.closing ?? 0))),
    rou: sum(act.map((s) => (i === 0 ? s[0].rouClosing + s[0].dep : s[i - 1]?.rouClosing ?? 0))),
  }));
}

// ---- overview ----------------------------------------------------------------
export const closeSteps = ["Start period", "Confirm payments", "Review events", "Generate journals", "Post journals", "Lock period"];
export const batches = { done: 18, total: 24 };
export const next30 = { amount: 131600, leases: 4, due: "3 Jan 2027" }; // shortcut: typed, not summed from schedules; derive once payment dates are modelled
export const expiring = [
  { code: "LSE-0071", decision: "Decide by 31 Dec" as const },
  { code: "LSE-0064", decision: "Renew (default)" as const },
];
export const inbox = [
  { kind: "approval", title: "LSE-0091 approval", sub: `Head office floor 4 · ${people.eric.name} · 2 h ago`, state: "Pending", action: "Review", href: "/leases/LSE-0091" },
  { kind: "import", title: "Import IMP-0044 · 2 leases", sub: "From lease_register_nov.xlsx · ready to commit", state: "Ready", action: "Commit", href: "/leases/imports" },
  { kind: "intake", title: "Intake · new lease request", sub: "Data centre rack space · from procurement@kivubank.rw", state: "New", action: "Open", href: "/leases/intake" },
];

// ---- detail (LSE-0087) -------------------------------------------------------
export const detailMeta: Record<string, { approvedBy: string; approvedAt: string; version: number }> = {
  "LSE-0087": { approvedBy: people.eric.name, approvedAt: "2 Dec 2026 17:02", version: 3 },
};
export const versions = [
  { v: "v1", label: "Draft", at: "25 Nov", who: "AM" },
  { v: "v2", label: "Submitted", at: "2 Dec 16:45", who: "AM" },
  { v: "v3", label: "Approved", at: "2 Dec 17:02", who: "EU" },
];
export const documents = [
  { name: "lease_agreement_signed.pdf", size: "1.8 MB" },
  { name: "schedule_A_site_plan.pdf", size: "640 KB" },
  { name: "lessor_quote_nov2026.pdf", size: "212 KB" },
  { name: "approval_LSE-0087_v3.pdf", size: "96 KB" },
];

// ---- new lease wizard (LSE-0092) ---------------------------------------------
export const wizardSteps = ["Basics", "Payments", "Assessment", "Rate", "Calculate", "Submit"] as const;
export const draft = {
  lease: leases.find((l) => l.code === "LSE-0092")!, term: 60, firstPayment: "1 Mar 2027", idc: 5500, ibr: 10.5, override: 11.25,
  reason: "Lessor quote dated 14 Nov 2026 includes a 0.75 pt premium for the 5-year fixed term.",
  evidence: { name: "lessor_quote_bugesera.pdf", size: "212 KB" },
  duplicate: { intake: "INT-0012", from: "procurement@kivubank.rw", start: "1 Feb 2027" },
};
/** Contracted rent is fixed: the payment that amortises 318,400 at the override rate. */
export const draftPayment = annuity(draft.lease.liability, draft.override, draft.term);
/** Liability = PV of the contracted payments at the chosen rate (last payment carries the rounding residue). */
export function draftLiability(ratePct: number) {
  if (ratePct === draft.override) return draft.lease.liability; // the schedule's opening; PV of the cent-rounded flows lands ±0.01 off
  const s = schedule(draft.lease.liability, 0, draft.override, draft.term), r = ratePct / 1200;
  return r2(s.reduce((pv, row, i) => pv + row.payment / (1 + r) ** (i + 1), 0));
}

// ---- close (Nov 2026) --------------------------------------------------------
export const closeDone = [
  { by: "AM", at: "1 Dec" }, { by: "AM", at: "2 Dec" }, { by: "EU", at: "2 Dec" },
];
export const payments = [
  { code: "LSE-0058", due: "1 Nov", amount: 41300.0 },
  { code: "LSE-0061", due: "1 Nov", amount: 10120.5 },
  { code: "LSE-0064", due: "1 Nov", amount: 2940.0 },
  { code: "LSE-0067", due: "5 Nov", amount: 17860.0, note: "Modified v2" },
  { code: "LSE-0071", due: "1 Nov", amount: 7200.0 },
  { code: "LSE-0079", due: "1 Nov", amount: 9880.0 },
  { code: "LSE-0083", due: "10 Nov", amount: 6190.0 },
];
export const paymentsTotal = sum(payments.map((p) => p.amount));
const NOV_INTEREST = 24566.3, NOV_DEP = 61840.4, RECLASS = 70008.92;
// shortcut: Nov interest/depreciation/reclass are typed, not derived from Nov schedules; derive when the close engine is wired.
export const journal = {
  id: "JRN-2026-11", batches: 24, lines: 92,
  rows: [
    { account: "2410 Lease liability", dr: paymentsTotal, cr: 0 },
    { account: "1010 Bank · lease payments", dr: 0, cr: paymentsTotal },
    { account: "6810 Interest expense", dr: NOV_INTEREST, cr: 0 },
    { account: "2410 Lease liability", dr: 0, cr: NOV_INTEREST },
    { account: "6820 ROU depreciation", dr: NOV_DEP, cr: 0 },
    { account: "1610 ROU accumulated depreciation", dr: 0, cr: NOV_DEP },
    { account: "2410 Lease liability · non-current", dr: RECLASS, cr: 0 },
    { account: "2420 Lease liability · current", dr: 0, cr: RECLASS },
  ],
};
export const journalTotals = { dr: sum(journal.rows.map((r) => r.dr)), cr: sum(journal.rows.map((r) => r.cr)) };

// ---- getters (the data seam for leases) --------------------------------------
const byCode = (c: string) => leases.find((l) => l.code === c);
export const getLeasesOverview = async () => ({ totals: LEASE_TOTALS, plan, period, next30, rundown: rundown(36), batches, steps: closeSteps, expiring: expiring.map((e) => ({ ...e, lease: byCode(e.code)! })), inbox, access: accessRestored }); // GET /api/leases/dashboard
export const getLeaseRegister = async () => ({ leases, plan, totals: LEASE_TOTALS, access: accessRestored, approvers: [people.jean, people.eric] }); // GET /api/leases
export const getLease = async (code: string) => { const l = byCode(code); return l && { lease: l, schedule: leaseSchedule(l), meta: detailMeta[code] ?? { approvedBy: people.eric.name, approvedAt: "-", version: 1 }, versions, documents }; }; // GET /api/leases/:code + /schedule
export const getLeaseDraft = async () => ({ draft, payment: draftPayment, steps: wizardSteps }); // GET /api/leases/drafts/:id
export const getLeaseClose = async () => ({ period, steps: closeSteps, done: closeDone, batches, payments: payments.map((p) => ({ ...p, name: byCode(p.code)!.name })), paymentsTotal, journal, journalTotals }); // GET /api/leases/periods/2026-11/close

// ---- secondary screens (imports, intake, journals history, reports, setup) ----
export const imports = [
  { id: "IMP-0044", file: "lease_register_nov.xlsx", rows: 2, by: "Eric Uwase", at: "3 Dec 09:12", state: "ready" as const },
  { id: "IMP-0043", file: "vehicles_q3.xlsx", rows: 1, by: "Aline Mugisha", at: "14 Oct", state: "committed" as const },
  { id: "IMP-0041", file: "opening_balances_2024.xlsx", rows: 9, by: "Aline Mugisha", at: "2 Jan", state: "committed" as const },
];
export const intake = [
  { id: "INT-0014", title: "Data centre rack space", from: "procurement@kivubank.rw", at: "3 Dec", state: "new" as const },
  { id: "INT-0012", title: "Branch office, Nyamata", from: "procurement@kivubank.rw", at: "18 Nov", state: "drafted" as const, lease: "LSE-0092" },
];
export const journalHistory = [
  { id: "JRN-2026-11", period: "Nov 2026", state: "generating" as const },
  { id: "JRN-2026-10", period: "Oct 2026", dr: 248112.4, state: "posted" as const },
  { id: "JRN-2026-09", period: "Sep 2026", dr: 246870.95, state: "posted" as const },
];
export const reports = [
  { title: "Lease liability roll-forward", body: "Opening, additions, interest, payments, closing by lease. IFRS 16.53." },
  { title: "Maturity analysis", body: "Undiscounted payments by year bucket. IFRS 7.39 / IFRS 16.58." },
  { title: "ROU asset movement", body: "Cost, depreciation and carrying amount by class. IFRS 16.53(a)." },
  { title: "Disclosure note pack", body: "Every lease note for the Nov 2026 accounts, as .docx." },
];
export const ibrTable = [
  { cls: "Property", y3: 9.75, y5: 10.5, y10: 11.25 },
  { cls: "Vehicle", y3: 10.5, y5: 11.0, y10: 11.75 },
  { cls: "Equipment", y3: 10.75, y5: 11.5, y10: 12.0 },
];
export const getLeaseImports = async () => imports; // GET /api/leases/imports
export const getLeaseIntake = async () => intake; // GET /api/leases/intake
export const getLeaseInbox = async () => inbox; // GET /api/leases/inbox
export const getLeaseJournals = async () => ({ history: journalHistory, current: journal, totals: journalTotals }); // GET /api/leases/journals
export const getLeaseReports = async () => reports; // GET /api/leases/reports
export const getLeaseSetup = async () => ({ ibr: ibrTable, version: "v3", setOn: "1 Oct 2026", accounts: [...new Set(journal.rows.map((r) => r.account.split(" · ")[0]))] }); // GET /api/leases/setup

// New-lease wizard steps; here (not in the client NewLease.tsx) so the server page can read them.
export const STEP_KEYS = ["basics", "payments", "assessment", "rate", "calculate", "submit"] as const;
export type StepKey = (typeof STEP_KEYS)[number];
