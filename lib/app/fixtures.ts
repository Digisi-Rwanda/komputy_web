// Dashboard fixtures: one consistent story (Kivu Commercial Bank, Q3 2026 signed off, Dec 2026 run in progress).
// Every screen reads from here through lib/app/data.ts, so a number shown twice is always the same number.

export type RunStatus =
  | "draft" | "validating" | "needs_fixing" | "queued" | "computing" | "complete"
  | "needs_review" | "returned" | "signed_off" | "failed" | "archived";
export type CheckState = "pass" | "review" | "block";
export type Stage = 1 | 2 | 3;

export type Person = { id: string; name: string; initials: string; email: string; role: string };

export const people = {
  aline: { id: "u_aline", name: "Aline Mugisha", initials: "AM", email: "aline@kivubank.rw", role: "Owner" },
  jean: { id: "u_jean", name: "Jean Habimana", initials: "JH", email: "jean@kivubank.rw", role: "Reviewer" },
  eric: { id: "u_eric", name: "Eric Uwase", initials: "EU", email: "eric.uwase@kivubank.rw", role: "Preparer" },
  patrick: { id: "u_patrick", name: "Patrick Nkurunziza", initials: "PN", email: "patrick@kivubank.rw", role: "Preparer" },
} satisfies Record<string, Person>;

export const me = people.aline;
export const workspace = { id: "ws_kivu", name: "Kivu Commercial Bank", short: "KIVU", initial: "K", role: "Owner", currency: "USD" };
export const workspaces = [workspace, { id: "ws_kmf", name: "Kivu Microfinance", short: "KMF", initial: "K", role: "Reviewer", currency: "RWF" }];
export const today = "2026-12-03";
export const engine = { version: "v1.3.0", released: "14 Aug 2026" };
export const quota = { used: 7, limit: 20 };
export const unreadCount = 3;

export type Run = {
  id: string; name: string; reportingDate: string; status: RunStatus; step?: string;
  author: Person; loans: number | null; totalEcl: number | null; deltaPct: number | null;
  engine: string; updated: string; sample?: boolean;
  stages?: { s1: number; s2: number; s3: number };
};

const p = people;
export const runs: Run[] = [
  { id: "RUN-0142", name: "Q3 2026 provisioning", reportingDate: "30 Sep 2026", status: "signed_off", author: p.aline, loans: 48312, totalEcl: 12846210.55, deltaPct: -0.2, engine: "v1.3.0", updated: "2 Oct 2026", stages: { s1: 2104880.12, s2: 3912004.9, s3: 6829325.53 } },
  { id: "RUN-0141", name: "Oct 2026 month end", reportingDate: "31 Oct 2026", status: "needs_review", author: p.aline, loans: 48390, totalEcl: 12912004.1, deltaPct: 0.5, engine: "v1.3.0", updated: "today 08:51", stages: { s1: 2120400.0, s2: 3950100.2, s3: 6841503.9 } },
  { id: "RUN-0140", name: "Nov 2026 draft", reportingDate: "30 Nov 2026", status: "draft", step: "Step 2/7", author: p.eric, loans: null, totalEcl: null, deltaPct: null, engine: "v1.3.0", updated: "today" },
  { id: "RUN-0139", name: "Q3 2026: rerun with new LGD", reportingDate: "30 Sep 2026", status: "returned", author: p.jean, loans: 48312, totalEcl: 12870552.81, deltaPct: 0.1, engine: "v1.3.0", updated: "29 Nov", stages: { s1: 2110000.0, s2: 3930552.81, s3: 6830000.0 } },
  { id: "RUN-0138", name: "Q2 2026 provisioning", reportingDate: "30 Jun 2026", status: "signed_off", author: p.aline, loans: 47905, totalEcl: 12870114.02, deltaPct: -1.1, engine: "v1.2.4", updated: "3 Jul", stages: { s1: 2310000.0, s2: 4060114.02, s3: 6500000.0 } },
  { id: "RUN-0137", name: "Q3 2026 test (12 loans)", reportingDate: "30 Sep 2026", status: "archived", author: p.eric, loans: 12, totalEcl: 12870552.81, deltaPct: null, engine: "v1.3.0", updated: "1 Oct" },
  { id: "RUN-0136", name: "Stress: SME downturn", reportingDate: "30 Sep 2026", status: "failed", author: p.eric, loans: 0, totalEcl: null, deltaPct: null, engine: "v1.3.0", updated: "11 Nov" },
  { id: "RUN-0135", name: "Q1 2026 provisioning", reportingDate: "31 Mar 2026", status: "signed_off", author: p.aline, loans: 47511, totalEcl: 13011402.77, deltaPct: 0.8, engine: "v1.2.4", updated: "4 Apr", stages: { s1: 2380000.0, s2: 4120000.0, s3: 6511402.77 } },
  { id: "RUN-0134", name: "Sample run", reportingDate: "31 Mar 2025", status: "complete", author: { ...p.aline, name: "System", initials: "SY" }, loans: 60, totalEcl: 31538270.42, deltaPct: null, engine: "v1.3.0", updated: "1 Oct", sample: true },
];
export const runsTotal = 11;
export const failedRun = { id: "RUN-0136", stage: "EAD", ref: "job_01HG4K_7Q", at: "11 Nov 16:32", message: "14 loans have Maturity Date before First Payment Date." };

// ECL overview (P08). Values in USD.
export const eclLatest = {
  run: runs[0], signedOffBy: p.jean, signedOffAt: "2 Oct", total: 12846210.55, previous: 12870552.81, deltaPct: -0.2,
  coverage: 2.31, coveragePrev: 2.27, exposure: 556.1e6, segments: 4, reconciliation: { passed: 7, total: 7, breaks: 0, acceptedWarnings: 2 },
  stageKpis: [
    { stage: 1 as Stage, label: "Performing", value: 2104880.12, share: 71.4, coverage: 0.53, delta: 1.2 },
    { stage: 2 as Stage, label: "SICR", value: 3912004.9, share: 21.0, coverage: 3.35, delta: -3.4 },
    { stage: 3 as Stage, label: "Credit impaired", value: 6829325.53, share: 7.6, coverage: 16.16, delta: 4.8 },
  ],
};
// last 8 runs, USD M, for the stacked bars
export const stageHistory = [
  { id: "RUN-0135", s1: 2.38, s2: 4.12, s3: 6.51 },
  { id: "RUN-0136", s1: 2.36, s2: 4.1, s3: 6.6 },
  { id: "RUN-0137", s1: 2.33, s2: 4.08, s3: 6.62 },
  { id: "RUN-0138", s1: 2.31, s2: 4.06, s3: 6.5 },
  { id: "RUN-0139", s1: 2.11, s2: 3.93, s3: 6.83 },
  { id: "RUN-0140", s1: 2.12, s2: 3.95, s3: 6.84 },
  { id: "RUN-0141", s1: 2.12, s2: 3.95, s3: 6.84 },
  { id: "RUN-0142", s1: 2.11, s2: 3.91, s3: 6.83 }, // 2.104880 rounds so the tooltip total reads 12.85M like the hero,
];
export const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const coverageTrend = {
  thisYear: [2.24, 2.26, 2.29, 2.27, 2.3, 2.28, 2.28, 2.27, 2.31, null, null, null],
  lastYear: [2.12, 2.15, 2.18, 2.2, 2.21, 2.19, 2.2, 2.22, 2.27, 2.29, 2.3, 2.3],
};
export const eclTrend = { // USD M, signed-off runs (P11)
  thisYear: [13.0, 12.8, 12.92, 13.05, 13.26, 13.05, 12.92, 12.78, 12.85, 12.86, 13.0, 12.92],
  lastYear: [12.95, 12.62, 12.62, 12.7, 12.86, 12.72, 12.62, 12.7, 12.62, 12.62, 12.72, 12.92],
  thisYearUntil: 9, // solid until Sep (index 8), dashed projection after
};
export const movement = [
  { label: "Opening", value: 12.87, total: true },
  { label: "New loans", value: 0.42 },
  { label: "Derecognised", value: -0.38 },
  { label: "Stage migration", value: 0.31 },
  { label: "PD change", value: -0.21 },
  { label: "LGD change", value: -0.17 }, // so the steps add up: 12,870,114.02 → 12,846,210.55 (see P31),
  { label: "Closing", value: 12.85, total: true },
];
export const insights = [
  { icon: "trend", text: "Stage 3 grew USD 0.31M, driven by SME, 14 loans migrated from Stage 2." },
  { icon: "pie", text: "Corporate coverage fell to 1.63% after collateral revaluation." },
  { icon: "check", text: "No reconciliation breaks; 2 PD warnings were reviewed and accepted." },
];
export const eclAttention = [
  { tone: "warn", text: "RUN-0141 awaits your sign off", action: "Review", href: "/ecl/runs/RUN-0141" },
  { tone: "bad", text: "RUN-0139 returned · 2 comments", action: "Open", href: "/ecl/runs/RUN-0139" },
  { tone: "bad", text: "RUN-0136 failed at EAD", action: "Retry", href: "/ecl/runs/RUN-0136" },
];

// Hub (P03)
export type ProductState = "active" | "trial_ended" | "soon";
export const products = [
  { id: "ecl", eyebrow: "Your product", code: "IFRS 9", name: "Expected Credit Loss", state: "active" as ProductState, art: "bars", href: "/ecl" },
  { id: "leases", eyebrow: "More from Komputy", code: "IFRS 16", name: "Lease Accounting", state: "trial_ended" as ProductState, art: "building", href: "/leases",
    body: "Account for leases, measure lease liabilities and right-of-use assets, and generate compliant reporting under IFRS 16.",
    meta: "LIABILITY USD 4.21M · ROU USD 3.88M · 8 LEASES · VIEW ONLY" },
  { id: "credit-score", eyebrow: "More from Komputy", code: "Credit Score Modeling", name: "Credit Risk & Scoring", state: "soon" as ProductState, art: "gauge", href: "/locked/credit-score",
    body: "Build, calibrate and deploy credit scorecards to support credit assessment, pricing and portfolio monitoring." },
  { id: "ifrs17", eyebrow: "More from Komputy", code: "IFRS 17", name: "Insurance Contracts", state: "soon" as ProductState, art: "shield", href: "/locked/ifrs17",
    body: "Measure, account for and report insurance contracts in compliance with IFRS 17." },
];
export const setupChecklist = [
  { label: "Create workspace", done: true },
  { label: "Invite your team", done: true },
  { label: "Add segments", done: true },
  { label: "Add collateral types", done: true },
  { label: "Set a default reviewer", done: false, action: "Set", href: "/ecl/setup" },
  { label: "Turn on two step verification", done: false, href: "/account/security" },
];
export const hubAttention = [
  { icon: "file", tone: "blue", title: "RUN-0141 is ready for your sign off", sub: "Jean Habimana · 12 min ago", action: "Review", primary: true, href: "/ecl/runs/RUN-0141" },
  { icon: "alert", tone: "bad", title: "RUN-0136 failed at reconciliation", sub: "11 Nov 2026 16:32", action: "Retry", href: "/ecl/runs" },
  { icon: "clock", tone: "warn", title: "Lease Accounting trial ended", sub: "8 of 10 leases used", action: "Request access", href: "/leases" },
];

// Home (P11)
export const homeKpis = [
  { icon: "file", label: "Total ECL", caption: "USD 12,870,552.81 previous run", value: "USD 12,846,210.55", foot: "Decreased 0.2% vs previous run", tone: "down-bad" },
  { icon: "pie", label: "Coverage ratio", caption: "2.27% previous quarter", value: "2.31%", foot: "Up 0.04 pts vs Q2", tone: "up-good" },
  { icon: "scale", label: "Lease liability", caption: "USD 4,155,900 last month", value: "USD 4,214,880", foot: "Increased 1.4% vs Oct", tone: "up-good" },
  { icon: "journal", label: "Journals posted · Nov", caption: "24 batches expected", value: "18 / 24", foot: "6 to post before lock", tone: "warn" },
];
export const pendingActions = [
  { product: "ECL", title: "RUN-0141 sign off", sub: "Jean Habimana · 12 min ago", status: "needs_review" },
  { product: "IFRS16", title: "LSE-0091 approval", sub: "Eric Uwase · 2 h ago", status: "pending" },
  { product: "IFRS16", title: "Import IMP-0044 · 2 leases", sub: "Ready to commit", status: "ready" },
  { product: "ECL", title: "RUN-0136 failed", sub: "EAD step · 11 Nov", status: "failed" },
  { product: "IFRS16", title: "Nov close · Generate journals", sub: "Step 4 of 6", status: "in_progress" },
];
export const recentActivity = [
  { at: "09:14", text: "Jean Habimana signed off RUN-0142" },
  { at: "08:51", text: "Aline Mugisha submitted RUN-0141 for review" },
  { at: "08:32", text: "Aline uploaded EAD_2025_03.xlsx" },
  { at: "Yesterday 17:02", text: "Eric Uwase approved LSE-0087" },
];
export const closeProgress = [
  { label: "Start period", state: "done" }, { label: "Confirm payments", state: "done" }, { label: "Review events", state: "done" },
  { label: "Generate journals", state: "current" }, { label: "Post journals", state: "todo" }, { label: "Lock period", state: "todo" },
] as const;

// Notifications (P06)
export type NotificationKind = "runs" | "leases" | "access" | "workspace";
export type Notification = {
  id: string; group: "today" | "yesterday" | "earlier"; kind: NotificationKind; icon: "file" | "download" | "check" | "warn" | "user" | "x" | "key" | "undo";
  tone: "blue" | "ok" | "warn" | "bad"; title: string; sub: string; action?: string; href?: string; unread: boolean;
};
export const notifications: Notification[] = [
  { id: "n1", group: "today", kind: "runs", icon: "file", tone: "blue", title: "RUN-0141 is ready for your sign off", sub: "Submitted by Jean Habimana · 'Please check SME stage 3 movement' · 12 min ago", action: "Review", href: "/ecl/runs/RUN-0141", unread: true },
  { id: "n2", group: "today", kind: "runs", icon: "download", tone: "ok", title: "Report ready: ECL board pack Q3 2026 (.pdf)", sub: "RUN-0142 · 2.4 MB · 40 min ago", action: "Download", unread: true },
  { id: "n3", group: "today", kind: "runs", icon: "check", tone: "ok", title: "RUN-0142 signed off", sub: "Jean Habimana · 09:14", href: "/ecl/runs/RUN-0142", unread: true },
  { id: "n4", group: "yesterday", kind: "leases", icon: "warn", tone: "warn", title: "Your Lease Accounting trial ended", sub: "Your data stays available view only. Request full access to keep working.", action: "Request access", href: "/leases", unread: false },
  { id: "n5", group: "yesterday", kind: "workspace", icon: "user", tone: "blue", title: "Patrick Nkurunziza joined the workspace", sub: "Invited by Aline Mugisha · Preparer on ECL", href: "/admin", unread: false },
  { id: "n6", group: "earlier", kind: "runs", icon: "x", tone: "bad", title: "RUN-0136 failed at reconciliation", sub: "EAD step · 14 loans have Maturity Date before First Payment Date · 11 Nov 2026 16:32", action: "Open", href: "/ecl/runs", unread: false },
  { id: "n7", group: "earlier", kind: "access", icon: "key", tone: "blue", title: "Access request REQ-0193 approved", sub: "Lease Accounting · by Kigali Komputy team · 10 Nov 2026", href: "/leases", unread: false },
  { id: "n8", group: "earlier", kind: "runs", icon: "undo", tone: "warn", title: "RUN-0139 returned with comments", sub: "Jean Habimana · 2 comments · 9 Nov 2026", action: "Open", href: "/ecl/runs/RUN-0139", unread: false },
  { id: "n9", group: "earlier", kind: "access", icon: "key", tone: "blue", title: "Access request REQ-0188 received", sub: "IFRS 17 interest · 2 Nov 2026", unread: false },
];
export const notificationPrefs = [
  { group: "ECL", rows: [["Run ready for review", true, true], ["Run signed off", true, true], ["Run returned", true, true], ["Run failed", true, true], ["Report ready", true, false]] },
  { group: "Leases", rows: [["Approval requested", true, true], ["Close step due", true, false], ["Trial ending", true, true]] },
  { group: "Access & workspace", rows: [["Access request decided", true, true], ["Member joined", true, false]] },
] as const;
export const mutedProducts = [{ name: "Expected Credit Loss", muted: true }, { name: "Lease Accounting", muted: false }];

// Activity (P07)
export type ActivityEvent = { id: string; ts: string; actor: Person | "system"; action: string; object: string; objectHref?: string; service: "ECL" | "Leases" | "Workspace"; ip: string };
export const activity: ActivityEvent[] = [
  { id: "ev1", ts: "03 Dec 09:14:22", actor: p.jean, action: "Signed off run", object: "RUN-0142", objectHref: "/ecl/runs/RUN-0142", service: "ECL", ip: "41.186.•.•" },
  { id: "ev2", ts: "03 Dec 08:51:40", actor: p.aline, action: "Submitted run for review", object: "RUN-0141", objectHref: "/ecl/runs/RUN-0141", service: "ECL", ip: "41.186.•.•" },
  { id: "ev3", ts: "03 Dec 08:47:12", actor: p.aline, action: "Accepted 2 PD warnings", object: "RUN-0141", objectHref: "/ecl/runs/RUN-0141", service: "ECL", ip: "41.186.•.•" },
  { id: "ev4", ts: "03 Dec 08:32:05", actor: p.aline, action: "Uploaded file", object: "EAD_2025_03.xlsx", service: "ECL", ip: "41.186.•.•" },
  { id: "ev5", ts: "03 Dec 08:30:44", actor: "system", action: "Validation completed", object: "job_01HG4K_7Q", service: "ECL", ip: "-" },
  { id: "ev6", ts: "02 Dec 17:02:31", actor: p.eric, action: "Lease approve", object: "LSE-0087", service: "Leases", ip: "196.12.•.•" },
  { id: "ev7", ts: "02 Dec 16:45:51", actor: p.aline, action: "Lease submit", object: "LSE-0087", service: "Leases", ip: "41.186.•.•" },
  { id: "ev8", ts: "02 Dec 11:23:47", actor: "system", action: "Trial expired", object: "leases", service: "Workspace", ip: "-" },
  { id: "ev9", ts: "01 Dec 10:05:13", actor: p.aline, action: "Member invited", object: "patrick@kivubank.rw", service: "Workspace", ip: "41.186.•.•" },
  { id: "ev10", ts: "01 Dec 10:04:58", actor: p.aline, action: "Role changed to Reviewer", object: "Eric Uwase", service: "Workspace", ip: "41.186.•.•" },
  { id: "ev11", ts: "30 Nov 16:47:42", actor: "system", action: "Auth signed in", object: "u_jean", service: "Workspace", ip: "-" },
  { id: "ev12", ts: "30 Nov 14:12:09", actor: p.aline, action: "Setup thresholds updated", object: "v4", service: "ECL", ip: "41.186.•.•" },
  { id: "ev13", ts: "29 Nov 09:40:00", actor: p.jean, action: "Returned run", object: "RUN-0139", objectHref: "/ecl/runs/RUN-0139", service: "ECL", ip: "41.186.•.•" },
  { id: "ev14", ts: "28 Nov 15:20:33", actor: p.aline, action: "Report generated", object: "Board pack Q3", service: "ECL", ip: "41.186.•.•" },
];
export const activityTotal = 1284;
export const activityDetail = {
  ev1: {
    title: "Signed off run RUN-0142", service: "ECL", actor: "Jean Habimana (Reviewer)", when: "03 Dec 2026 09:14:22 UTC",
    object: "RUN-0142 Q3 2026 provisioning", requestId: "req_01HJ7Z3K9QW", ip: "41.186.•.• (hashed)", stepUp: "Verified with authenticator",
    before: { status: "needs_review", signedOffBy: null, signedOffAt: null },
    after: { status: "signed_off", signedOffBy: "u_jean", signedOffAt: "2026-12-03T09:14:22Z" },
    hash: "sha256 7be1…c40d", href: "/ecl/runs/RUN-0142",
  },
};

// New run (P12-P18)
export const newRun = {
  name: "Dec 2026 month end", description: "Month-end provision. New SME collateral valuations from Nov.", reportingDate: "31 Dec 2026", currency: "USD",
  segments: ["Corporate", "Retail", "SME", "Mortgage"], defaultReviewer: p.jean, collateralTypes: 4,
  thresholds: { version: "v4", text: "Cure band 2.0-90.0% · Offbooks spike ≤ 10 pts · Min history 3 months · ECL capped at outstanding" },
  duplicateFrom: "RUN-0142",
};
export type Check = { code: string; state: CheckState; title: string; body: string; link?: string };
export const pdFiles = [
  { name: "PD_2025_Jan_Feb.xlsx", size: "8 KB", meta: "1 SHEET · 2 MONTHS · 60 LOANS" },
  { name: "PD_2025_Mar_Apr.xlsx", size: "8.3 KB", meta: "1 SHEET" },
  { name: "PD_2025_May.xlsx", size: "8.3 KB", meta: "1 SHEET" },
];
export const pdChecking = [
  { label: "Format & completeness", detail: "8 checks · all files readable", state: "done" },
  { label: "Combine periods", detail: "Jan-May 2025 · 5 consecutive months", state: "done" },
  { label: "Transition matrices", detail: "Corporate done · Retail running · SME waiting", state: "running", pct: 45 },
  { label: "Business & statistical checks", detail: "EC-11 to EC-19", state: "todo" },
  { label: "PD term structure preview", detail: "Steps 1-7", state: "todo" },
] as const;
export const pdFormatChecks = 8;
export const pdBusinessChecks: Check[] = [
  { code: "EC-11", state: "pass", title: "Chronological month coverage", body: "Reporting months run consecutively in every segment, no gaps to silently distort the transition matrix." },
  { code: "EC-12", state: "pass", title: "Loan ID format consistency", body: "All 60 Loan IDs follow one consistent pattern (LN-2025-COR-001)." },
  { code: "EC-13", state: "pass", title: "Minimum transition history", body: "Every segment has at least 3 monthly transitions behind its matrix." },
  { code: "EC-14", state: "pass", title: "Stage-mix plausibility", body: "Stage 1/2/3 exposure split falls within the expected range for every segment (Stage 3 at or below 40.0%)." },
  { code: "EC-15", state: "pass", title: "Marginal PD bounds", body: "Every computed default probability is between 0% and 100%, and the cumulative Stage 3 probability never decreases over the 299-month horizon." },
  { code: "EC-16", state: "review", title: "Cure rate sanity", body: "Cure rate outside the configured 2.0%-90.0% band for Corporate (0.0%). The cure rate feeds LGD, so an implausible value moves ECL directly.", link: "See 10 loans" },
  { code: "EC-17", state: "review", title: "Offbooks rate spike", body: "Off-book exits spike above the trailing average in Corporate Mar 2025 (12.1% vs 0.0% trailing). Worth confirming these are genuine closures rather than a missing month of data.", link: "See 6 loans" },
  { code: "EC-19", state: "pass", title: "Degenerate transition rows", body: "Every starting stage in every segment has observed exposure, so no PD curve is zero by construction." },
];
export const pdEngineNote = "Generated by engine v1.3.0 (transition matrix with 299 monthly powers, Stage 1 → 3 folded into Stage 2, Stage 3 absorbing) from 236 rows across 2 data sheets in 2 PD files. Nothing has been saved; re-running on the same files reproduces this exactly.";
export const pdCheckedMeta = "CHECKED 3 DEC 2026 08:47 · 236 ROWS · 3 SEGMENTS · JAN-APR 2025";
export const pdSegments = ["Corporate", "Retail", "SME"];
// Observed matrix, Corporate (P15). [pct, amount USD M, count]
export const pdMatrix = {
  cols: ["Stage 1", "Stage 2", "Stage 3", "Offbooks"],
  rows: [
    { from: "Stage 1", cells: [[82.4, 8.2, 31], [11.7, 1.2, 4], [0, 0, 0], [5.9, 0.6, 2]] },
    { from: "Stage 2", cells: [[18.8, 0.9, 2], [41.5, 2.0, 4], [39.7, 1.9, 4], [0, 0, 0]] },
    { from: "Stage 3", cells: [[0, 0, 0], [0, 0, 0], [100, 12.9, 6], [0, 0, 0]] },
  ],
  cureRate: 0, loansObserved: 10, months: 4,
  flow: { thisMonth: [31, 6, 6], nextMonth: [31, 6, 6] },
};
export const pdLoans = [
  { id: "LN-2025-COR-001", month: "Jan 2025", from: "1", to: "1", outstanding: 4360132.98 },
  { id: "LN-2025-COR-002", month: "Jan 2025", from: "1", to: "2", outstanding: 4789617.96 },
  { id: "LN-2025-COR-003", month: "Jan 2025", from: "1", to: "2", outstanding: 3693974.7 },
  { id: "LN-2025-COR-004", month: "Jan 2025", from: "2", to: "2", outstanding: 3998292.95 },
  { id: "LN-2025-COR-005", month: "Jan 2025", from: "3", to: "3", outstanding: 3319805.08 },
  { id: "LN-2025-COR-006", month: "Jan 2025", from: "1", to: "off", outstanding: 2042951.48, flag: "EC-17" },
  { id: "LN-2025-COR-007", month: "Feb 2025", from: "1", to: "1", outstanding: 2911044.1 },
  { id: "LN-2025-COR-008", month: "Feb 2025", from: "2", to: "3", outstanding: 1960000.0 },
];
export const pdLoansTotal = 39;
export const pdTermSteps = ["Observed", "1 · 2 · % & cure", "3 · Normalize", "4 · Powers", "5-6 · Dataset", "7 · Final output"];

// Term structure: absorbing chain from the observed (normalised, Offbooks folded) matrix, 299 monthly powers.
// shortcut: illustrative 3-state chain fitted to the P16 curves (S1 ~27%/85%, S2 ~61%/92% at m12/m60); real values come from GET /api/ecl/runs/:id/pd-preview.
const T = [[0.93, 0.07, 0], [0.19, 0.612, 0.198], [0, 0, 1]];
const mul = (a: number[][], b: number[][]) => a.map((r) => b[0].map((_, j) => r.reduce((s, v, k) => s + v * b[k][j], 0)));
export const pdPowers: number[][][] = (() => { const out = [T]; for (let i = 1; i < 299; i++) out.push(mul(out[i - 1], T)); return out; })();
export const pdTermRows = (segment = "Corporate") =>
  [0, 1, 2].flatMap((from) =>
    pdPowers.map((m, i) => {
      const s3 = m[from][2], prev = i ? pdPowers[i - 1][from][2] : 0;
      const marginal = i === 0 ? s3 : prev >= 1 ? 0 : (s3 - prev) / (1 - prev);
      return { segment, month: i + 1, transition: `Stage ${from + 1}`, s1: m[from][0], s2: m[from][1], s3, marginal, cure: 0 };
    }),
  );
export const pdCumulative = [0, 1, 2].map((from) => pdPowers.slice(0, 60).map((m) => m[from][2]));

// LGD (P18)
export const lgdFile = { name: "LGD_2025_03.xlsx", size: "9 KB", meta: "1 SHEET · 60 LOANS · 41 CUSTOMERS" };
export const collateral = [
  { type: "Real Estate", haircut: 20, years: 1.5, loans: 31, value: 41220000 },
  { type: "Motor Vehicle", haircut: 35, years: 0.5, loans: 14, value: 3905400 },
  { type: "Cash Deposit", haircut: 0, years: 0.08, loans: 6, value: 1860000 },
  { type: "Corporate Guarantee", haircut: 15, years: 1.0, loans: 9, value: 5400000 },
];
export const collateralCoverage = {
  pct: 42.4, discounted: 37.38e6, outstanding: 88.06e6,
  split: [
    { label: "Fully covered", loans: 22, amount: 28.1e6, color: "s1" },
    { label: "Partially covered", loans: 18, amount: 39.6e6, color: "blue" },
    { label: "Unsecured", loans: 20, amount: 20.4e6, color: "off" },
  ],
};
export const lgdChecks = {
  passed: 7, review: 1, block: 0, exceptions: 35,
  review1: { code: "LG-14", title: "Customer collateral consistent", body: "Collateral is held per customer and repeated on each loan row; where rows differ the lowest value is used (35 lines: CUST-0002, CUST-0007, CUST-0008 and 32 more)." },
  notes: [
    ["LG-17", "Collateral coverage", "60 loans: 22 fully covered (LGD 0), 20 unsecured (LGD 100%)"],
    ["LG-18", "Loans with PD history", "every collateral loan appears in the PD history"],
    ["LG-19", "Engine v1.3.0", "Discounted Collateral = Σ Loan Proportion × Collateral × (1 − Haircut) × (1 + EIR)^−years"],
  ],
};

// PD blocking (P17)
export const pdBlocking = {
  summary: { passed: 12, review: 1, block: 2 },
  file: "PD_2025_Mar_Apr.xlsx",
  ec03: { found: ["Stage", "Stg"], body: "'Staging' not found in PD_2025_Mar_Apr.xlsx (sheet 'Loans'). Found similar columns: Stage, Stg." },
  ec11: { months: [["Jan", true], ["Feb", false], ["Mar", true], ["Apr", true]] as [string, boolean][], affected: 214, body: "Feb 2025 is missing for Retail; months must run consecutively so transitions aren't skipped." },
  ec16: "Cure rate outside the configured 2.0%-90.0% band for Retail (94.1%).",
  affectedRows: Array.from({ length: 8 }, (_, i) => ({ row: 12 + i, loan: `LN-2025-RET-00${i + 1}`, month: i === 7 ? "Apr 2025" : "Mar 2025", issue: "previous month (Feb 2025) not found" })),
  job: "job_01HG4K_7Q", checkedAt: "3 DEC 2026 08:47",
};

// Command palette
export const paletteActions = [
  { label: "New ECL run", href: "/ecl/runs/new", icon: "plus" },
  { label: "New lease", hint: "VIEW ONLY", icon: "lock", disabled: true },
  { label: "Invite member", keys: ["G", "I"], href: "/admin", icon: "users" },
  { label: "Generate report", href: "/ecl/reports", icon: "chart" },
];
export const palettePages = [
  ["Product Hub", "/hub", "Workspace › Hub"], ["Home", "/home", "Workspace › Home"], ["ECL overview", "/ecl", "ECL › Overview"],
  ["ECL runs", "/ecl/runs", "ECL › Runs"], ["New ECL run", "/ecl/runs/new", "ECL › Runs"], ["Results explorer", "/ecl/results", "ECL › Results"],
  ["Compare runs", "/ecl/compare", "ECL › Compare"], ["Lease register", "/leases/register", "Leases › Register"],
  ["Activity", "/activity", "Workspace › Activity"], ["Notifications", "/notifications", "Workspace › Activity"],
] as const;

// New-run additions (agent N). Loan-level PD rows: the 8 above plus 31 generated, flags derived by rule
// (EC-16: stayed in Stage 2/3, no cure; EC-17: left the book) so "See 10 loans" / "See 6 loans" match the table.
const pdPattern = "11 12 22 11 1o 11 23 21 11 33 12 11 1o 22 11 11 33 1o 21 11 22 11 12 1o 11 23 11 21 1o 11 11".split(" ");
export const pdLoanRows = [
  ...pdLoans.map(({ id, month, from, to, outstanding }) => ({ id, month, from, to, outstanding })),
  ...pdPattern.map((p, i) => ({
    id: `LN-2025-COR-${String(i + 9).padStart(3, "0")}`, month: ["Feb 2025", "Mar 2025", "Apr 2025"][Math.floor(i / 11)],
    from: p[0], to: p[1] === "o" ? "off" : p[1], outstanding: 1_150_000 + ((i * 7919) % 3400) * 1000 + ((i * 37) % 100) / 100,
  })),
].map((l) => ({ ...l, segment: "Corporate", flag: l.to === "off" ? "EC-17" : l.from !== "1" && l.to !== "1" ? "EC-16" : undefined }));
export const pdFormatList: Check[] = [
  ["EC-01", "Files readable", "Every file opens and has one data sheet."], ["EC-02", "Sheet 'Loans' present", "Each file has a sheet named Loans."],
  ["EC-03", "Required columns present", "Loan ID, Segment, Reporting Month, Staging and Outstanding Amount found."], ["EC-04", "Dates parse", "Every Reporting Month reads as a month end."],
  ["EC-05", "Amounts numeric", "Outstanding Amount is numeric and not negative."], ["EC-06", "No duplicate loans per month", "Each Loan ID appears once per reporting month."],
  ["EC-07", "Staging values valid", "Staging is 1, 2 or 3 on every row."], ["EC-08", "Segments known", "Every segment matches setup."],
].map(([code, title, body]) => ({ code, title, body, state: "pass" as CheckState }));
export const lgdCheckList: Check[] = [
  { code: "LG-01", state: "pass", title: "File readable", body: "One sheet, 60 loan rows, 41 customers." },
  { code: "LG-02", state: "pass", title: "Required columns present", body: "Customer ID, Loan ID, Collateral Type, Collateral Value, Loan Proportion and EIR found." },
  { code: "LG-03", state: "pass", title: "Customers link to loans", body: "Every Customer ID links to at least one loan in the PD history." },
  { code: "LG-11", state: "pass", title: "Collateral types match setup", body: "All 4 collateral types are configured in setup version 4." },
  { code: "LG-14", state: "review", title: lgdChecks.review1.title, body: lgdChecks.review1.body },
  ...lgdChecks.notes.map(([code, title, body]) => ({ code, title, body, state: "pass" as CheckState })),
];
export const lgdLoans = [
  ["LN-2025-COR-001", "CUST-0001", 4360132.98, 1, 5200000], ["LN-2025-COR-002", "CUST-0002", 4789617.96, 0.6, 3100000],
  ["LN-2025-COR-003", "CUST-0002", 3693974.7, 0.4, 3100000], ["LN-2025-COR-004", "CUST-0004", 3998292.95, 1, 0],
  ["LN-2025-COR-005", "CUST-0005", 3319805.08, 1, 1860000], ["LN-2025-COR-006", "CUST-0006", 2042951.48, 1, 2400000],
  ["LN-2025-COR-007", "CUST-0007", 2911044.1, 0.5, 1650000], ["LN-2025-COR-008", "CUST-0007", 1960000, 0.5, 1650000],
  ["LN-2025-RET-001", "CUST-0008", 412300.5, 1, 380000], ["LN-2025-RET-002", "CUST-0009", 288940, 1, 0],
  ["LN-2025-SME-001", "CUST-0010", 1250400, 1, 900000], ["LN-2025-SME-002", "CUST-0011", 874210.25, 1, 1300000],
].map(([loan, customer, outstanding, proportion, collateral]) => {
  // Discounted = proportion × collateral × (1 − 20% haircut) × (1 + 12% EIR)^−1.5 (illustrative single type).
  const discounted = (proportion as number) * (collateral as number) * 0.8 * Math.pow(1.12, -1.5);
  return { loan: loan as string, customer: customer as string, outstanding: outstanding as number, proportion: proportion as number, discounted, coverage: Math.min(1, discounted / (outstanding as number)) };
});
export const lgdExceptions = [
  ["CUST-0002", "LN-2025-COR-002", "Collateral value differs across rows (3,100,000 vs 3,250,000); lowest used"],
  ["CUST-0002", "LN-2025-COR-003", "Collateral value differs across rows (3,100,000 vs 3,250,000); lowest used"],
  ["CUST-0007", "LN-2025-COR-007", "Collateral type differs across rows (Real Estate vs Motor Vehicle); first used"],
  ["CUST-0007", "LN-2025-COR-008", "Collateral type differs across rows (Real Estate vs Motor Vehicle); first used"],
  ["CUST-0008", "LN-2025-RET-001", "Valuation date older than 24 months; value kept"],
  ["CUST-0012", "LN-2025-SME-004", "Loan proportion sums to 0.95 for the customer; scaled to 1.00"],
  ["CUST-0015", "LN-2025-SME-007", "Collateral value differs across rows (640,000 vs 655,000); lowest used"],
  ["CUST-0019", "LN-2025-COR-014", "Collateral value differs across rows (2,050,000 vs 2,100,000); lowest used"],
].map(([customer, loan, issue]) => ({ code: "LG-14", customer, loan, issue }));
