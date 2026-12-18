// Leases DTOs (komputy_server/api/src/modules/leases/**/*.dto.ts) and their view mappings. Money arrives as decimal strings; Number() only here, for display.

/* ---------- DTOs ---------- */
export type DtoStatus = "draft" | "submitted" | "approved" | "modified" | "expiring" | "terminated";
export type RegisterRow = {
  id: string; code: string; name: string; counterparty: string; counterpartyId: string; assetClass: string; assetClassLabel: string;
  entity: string; location: string; start: string | null; end: string | null; liability: string | null; rouAsset: string | null; rate: string | null;
  status: DtoStatus; exempt: string | null; createdBy: string; createdById: string; updatedAt: string | null; rev: number;
  /** The lease's own currency; for one in another currency, the latest closing rate and the amounts at it (null without a rate). */
  currency?: string; fxRate?: string | null; liabilityHome?: string | null; rouHome?: string | null;
  /** The figures come from the approved schedule; false for a draft or a lease waiting for its first approval (a preview). */
  onBooks?: boolean;
};
export type RegisterView = "all" | "active" | "drafts" | "submitted" | "expiring";
export type RegisterFilter = { view: RegisterView; q?: string; assetClass?: string; status?: string; savedViewId?: string; page?: number; pageSize?: number };
/** totalLiability is in `currency` (yours); leases in the `untranslated` currencies have no closing rate yet and are left out of it. */
export type RegisterList = { items: RegisterRow[]; total: number; totalLiability: string; currency?: string; untranslated?: string[]; counts: Record<string, number> };
export type SavedView = { id: string; name: string; query: string; shared: boolean; mine: boolean };
export type Comment = { by?: string; byName?: string; at?: string; text?: string; field?: string | null };
export type Version = {
  id: string; n: number; status: string; event: string; effectiveDate: string; reason: string;
  terms: Record<string, unknown> | null; assessment: Record<string, unknown> | null; rate: { value?: string; source?: string; reason?: string } | null;
  createdBy: string; createdAt: string | null; submittedBy: string | null; submittedAt: string | null; approverId: string | null;
  decidedBy: { id: string; name: string | null } | null; decidedAt: string | null; comments: Comment[];
  calculated?: { at: string | null; liability?: string | null; rou?: string | null; checksOk?: boolean } | null;
};
export type LeaseDoc = { id: string; name: string; size: number; sha256: string; kind: string; contentType: string; uploadedBy: string; uploadedAt: string | null; versionN: number | null };
export type LeaseDetailDto = {
  id: string; code: string; name: string; assetClass: string; assetClassLabel: string; counterpartyId: string; counterparty: string; entityId: string;
  location: string; currency: string; ownerId: string; costCentre: string | null; status: string; exempt: boolean; versions: Version[]; docs: LeaseDoc[];
  wizardStep: number | string | null; createdAt: string | null; updatedAt: string | null; rev: number; verificationFailed?: boolean;
};
export type ScheduleRowDto = { month: string; periodEnd?: string; liabOpening: string; interest: string; payments: string; liabClosing: string; depreciation: string; rouOpening?: string; rouClosing: string; hasEvent?: boolean; /** Only on a lease whose asset was written down. */ impairment?: string; /** A sale and leaseback's loan from the buyer. */ slbInterest?: string; slbPayments?: string; slbClosing?: string };
export type ScheduleDto = { exempt: boolean | null; engineVersion: string | null; computedAt: string | null; monthly: ScheduleRowDto[]; annual: ScheduleRowDto[]; journals: { date: string; memo: string; kind: string; account: string; debit: string; credit: string }[] };
export type AuditRow = { at: string; actorId: string | null; actor: string; initials: string; action: string; object: string };
export type Calc = { rev: number; versionId: string; liability: string | null; rou: string | null; checksOk: boolean; computation: Record<string, unknown> | null };
export type EventKind = "index" | "term" | "modification" | "termination" | "sublease" | "sublease_end" | "impairment";
export type SubleaseIn = { sublessee: string; endDate: string; amount: string; frequency: string; timing: string; share?: string; escalationPct?: string; classification?: "finance" | "operating"; classificationReason?: string;
  /** IFRS for SMEs: what the part sublet is worth on the day, for the rate implicit in a finance sublease (20.17). */ fairValue?: string;
  /** IFRS for SMEs: what it will be worth when it comes back, if before your own lease ends (unguaranteed residual value, 20.17(b)). */ residualValue?: string };
export type EventIn = { rev: number; event: EventKind; effectiveDate: string; reason?: string; newAmount?: string; newEndDate?: string; rate?: Record<string, unknown>; scopeDecrease?: string; terminationPenalty?: string; sublease?: SubleaseIn;
  /** A sublease that ended early: its place in the lease's list, and what was paid on leaving (negative: paid to the sublessee). */ subleaseEnd?: { index: number; fee: string };
  /** The leased asset written down (IAS 36), in your currency: what it is worth now, or its loss. */ impairment?: { basis: "worth" | "loss"; amount: string; method?: "use" | "sell" };
  /** Ending early a sale and leaseback that was not a sale (IFRS 16.103): the loan paid off and the asset kept, or the buyer keeps it (its book value that day, in your currency). */
  slbEnd?: { outcome: "kept" | "sold"; carryingAmount?: string; carryingRate?: string } };
/** What the worker worked out, in your currency; a negative loss takes back an earlier one, "limited" when it stops at what the asset would have stood at. */
export type ImpairmentPreview = { before: string; after: string; limited: boolean; currency: string };
/** A sublease as the head lease's terms store it (worker domain/sublease.py). */
export type Sublease = { start: string; endDate: string; sublessee: string; amount: string; frequency: string; timing: string; share: string; classification: "finance" | "operating"; suggested: string; basis: string; override: string;
  /** Per cent a year, on each anniversary of the sublease. */ escalationPct?: string;
  /** Set when the classification follows from the head lease (a short-term lease, IFRS 16 B58(a)): no choice to offer. */ fixed?: boolean;
  /** Ended early: the first day the space is back, and what the sublessee paid on leaving (negative: paid to them). */ ended?: string; endFee?: string;
  /** The rate it is measured at: the head lease's (IFRS 16.68), or the rate implicit in it under IFRS for SMEs (20.17). */ rate?: string;
  /** IFRS for SMEs, a finance sublease: what was sublet was worth on the day, and what it is expected to be worth when it comes back. */ fairValue?: string; residualValue?: string };
export type SubleasePreview = Sublease & { netInvestment: string; gain: string; rouDerecognised: string;
  /** Ending one early: rent earned but not yet received at the end of the month before (negative: received ahead). */ accruedBefore?: string;
  /** Set when subletting puts your own low-value lease on the balance sheet (IFRS 16 B7): what you owe and the asset then. */ headLiability?: string; headRou?: string };
export type EventPreview = { ok: boolean; segment: Record<string, unknown> | null; journals: Record<string, unknown>[]; sublease?: SubleasePreview | null;
  /** A lease expensed under the exemption: the expense still to come from the date of the change, before and after it. */
  expense?: { before: string; after: string; endDate: string; /** Sale and leaseback: what the changed rent no longer repays of the buyer's loan. */ loanReleased?: string } | null;
  impairment?: ImpairmentPreview | null;
  /** Ending early a sale and leaseback that was not a sale: the buyer's loan that goes, what was paid, the asset's book value if sold, and the gain or loss. */
  slbEnd?: { outcome: "kept" | "sold"; loan: string; paid: string; carryingAmount: string | null; gain: string } | null };
export type RateOut = { value: string; source: "curve"; curveVersion: number | null; termYears: number };

export type Period = { key: string; status: string; lockedBy: string | null; lockedAt: string | null; reopenLog: unknown; closeStarted: boolean; batchCode: string | null };
export type Payment = { id: string; date: string; vendor: string; amount: string; reference: string; leaseId: string | null; leaseCode: string | null; expected: string | null;
  /** A lease in another currency: its currency and the expected amount in the company's currency (the month's average rate). */
  currency?: string | null; expectedFunctional?: string | null; paidIn?: string | null; match: string; resolution: string | null; resolutionNote: string | null; resolvedBy: string | null };
export type CloseStep = { id: string; status: string; doneBy?: string | null; doneAt?: string | null; note?: string | null };
export type CloseDto = {
  period: string; periodStatus: string; started: boolean; startedBy: string | null; startedAt: string | null; steps: CloseStep[];
  batchId: string | null; batchCode: string | null; batchStatus: string | null; payments: Payment[]; paymentsTotal: string;
  /** Realised exchange difference on foreign rent paid in the company's currency (a loss is positive), posted on approval. */
  paymentsFx?: string;
  /** Variable rent resolved at month-end, in your currency (IFRS 16.38(b)); it reaches the journals when they are approved. */
  paymentsVariable?: string;
  issues: Record<string, { errors: string[]; warnings: string[] }>; reconciliations: { id: string; label: string; books: string; gl: string; ok: boolean; diff: string }[]; sourceChecksum: string;
};
export type BatchSummary = {
  id: string; code: string; period: string; type: string; status: string; lines: number; total: string; erpRef: string | null; createdBy: string; createdAt: string | null;
  approvedBy: string | null; approvedAt: string | null; exportedAt: string | null; postedBy: string | null; postedAt: string | null; reversalOf: string | null; reversedBy: string | null;
};
export type Batch = BatchSummary & { accounts: { account: string; glAccount: string; label: string; debit: string; credit: string }[] };

export type ImportIssue = { severity: "error" | "warning"; column?: string | null; message: string };
export type ImportRow = { row: number; ref: string; name: string; issues: ImportIssue[]; action: string; leaseId: string | null; outcome: string | null; outcomeMessage: string | null };
export type ImportBatch = {
  id: string; fileName: string; size: number; status: string; progress: number; headers: string[]; mapping: Record<string, string>; warningsAccepted: boolean;
  createdByName: string; createdAt: string | null; committedAt: string | null; rowCount: number; errors: number; warnings: number; rows?: ImportRow[];
};
export type IntakeItem = { id: string; ref: string; name: string; status: "extracting" | "ready" | "needs_review" | "error" | "approved" | "created" | "waiting";
  /** amend: the document changes the lease in target (leaseId), recorded as a lease event for approval. */
  action: "create" | "amend"; target?: { id: string; code: string; name: string } | null; fileName: string | null; issues: { field: string; level: string; message: string; code?: string }[]; leaseId: string | null;
  /** An amendment that changes a new lease in the same upload: that lease's item id. It waits until the lease is approved. */
  waitsFor?: string | null; message?: string; model?: string | null; tokens?: number | null; cost?: number | null;
  fields: Record<string, IntakeValue>; arrays: Record<"payments" | "options" | "components", Record<string, IntakeValue>[]> };
/** GET /api/leases/register/cpi: an active, capitalised lease a CPI update can apply to (linked: intake recorded its index). */
export type CpiLease = {
  id: string; code: string; name: string; counterparty: string; rev: number; currency: string; frequency: string | null;
  steps: { from: string; amount: string }[]; baseAmount: string | null; endDate: string | null;
  linked: boolean; indexName: string | null; indexBase: string | null; baseRent: string | null; lastUpdate: string | null; pending: boolean;
};
export type IntakeValue = { value: string | null; source: string; page?: number; quote?: string; confidence?: "high" | "medium" | "low"; note?: string };
export type SheetMapping = { sheet: string; role: string; columns: Record<string, string | null>; samples?: Record<string, string[]> };
export type IntakeBatch = {
  code: string; kind: "sheet" | "documents"; status: "uploading" | "processing" | "review" | "committing" | "done" | "failed" | "cancelled";
  progress: number; total: number; createdAt: string; createdBy: string; fileNames: string[];
  counts: { ready: number; needs_review: number; error: number; approved: number; created: number }; mapping?: SheetMapping[]; items?: IntakeItem[];
};
export type IntakeModel = "qwen" | "llama" | "sonnet" | "opus";
export type IntakeSettings = {
  aiEnabled: boolean; model: IntakeModel; fallback: boolean; configured: boolean;
  providers: { cloudflare: boolean; anthropic: boolean }; spend: { month: string; contracts: number; cost: number };
};
/** Short name for "Read by …"; falls back to the raw id the server sent. */
export const intakeModelName = (m: string) => Object.entries({ qwen: "Qwen 3.8", llama: "Llama 4 Scout", sonnet: "Claude Sonnet", opus: "Claude Opus" }).filter(([k]) => m.includes(k)).map(([, v]) => v).join(" + ") || m;
export type InboxItem = {
  id: string; type: "lease" | "setup" | "event" | "journal"; title: string; meta: string; at: string | null; by: string; byId: string; status: string; due?: boolean;
  leaseId?: string; lease?: string; version?: number; rev?: number; liability?: string | null; rou?: string | null; returnComment?: string; setupKind?: string; batchCode?: string; period?: string;
};
export type InboxDto = { waiting: InboxItem[]; submitted: InboxItem[]; done: InboxItem[] };
/** IFRS 16 notes for the financial statements (GET /leases/reports/notes). Values are 2dp strings, or a text such as "Not recorded in Komputy". */
export type NoteTable = { title?: string; columns: string[]; rows: { label: string; values: string[]; kind?: string }[] };
/** GET /api/leases/:id/classification (IFRS for SMEs Section 20). */
export type ClassFacts = { transfersOwnership?: boolean; specialised?: boolean; economicLifeYears?: number | null; fairValue?: string | null; inflationLinked?: boolean;
  /** The agreed change (its version number) from which the lease is of the other class than the decision (20.8); the asset's fair value that day, when it became a finance lease. */ changeFrom?: number | null; changeFairValue?: string | null; /** The last agreed change the reviewer's decision looked at. */ checkedTo?: number | null };
export type LeaseClassification = {
  framework: string; treatment: string | null;
  applied: { class: string; suggested: string; decided: boolean; reasons: string[]; inflationLinked: boolean;
    changes?: { n: number; from: string; event: string; suggested: string; reasons: string[] }[]; changeFrom?: number | null; changeDate?: string | null; changeRate?: string | null; changeAtFairValue?: boolean } | null;
  decision: "finance" | "operating" | null; rationale: string; facts: ClassFacts; decidedBy: string | null; decidedAt: string | null;
};
export type LeaseNotes = {
  framework?: string;
  ifrs18?: { from: string; applies: boolean; firstYear: boolean; early: boolean } | null;
  period: string; periodEnd: string; fyFrom: string; priorPeriodEnd: string; currency: string; leases: number; exemptLeases: number; warnings: string[];
  notes: { id: string; title: string; refs: string; text: string[]; tables: NoteTable[] }[];
  checklist: { item: string; label: string; refs: string; status: "included" | "manual"; note: string }[];
};
export type ReportKind = "roll_forward" | "maturity" | "current_split" | "disclosure" | "close_checklist";
export type ReportFile = { id: string; fileName: string; kind: string | null; period: string | null; size: number | null; createdBy: string | null; createdAt: string | null };
export type Portfolio = {
  period: string; currency: string;
  overview: { liability: string; rou: string; current: string; nonCurrent: string; due30: string; due30Count: number; expiring12: number; active: number;
    /** [leaseId, code, name, counterparty, end, liability] */ expiries: [string, string, string, string, string, string][]; maturity: [string, string][] };
};
export type SetupVersion = { kind: string; version: number; effectiveFrom: string; status: string; reason: string; createdBy: string; createdAt: string | null; approvedBy: string | null; approvedAt: string | null; data?: Record<string, unknown> } & Record<string, unknown>;
export type SetupMember = { id: string; name: string; initials: string; role: string; title: string };
export type Setup = {
  steps: { id: string; label: string; status: "approved" | "pending" | "draft" | "not-started" }[];
  entity: { id: string; name: string; currency: string; country: string; fyStartMonth: number; ifrs18From: string | null; ifrs18Required: string; interestPaidActivity: "financing" | "operating" } | null;
  book: { name: string; standardVersion: string; framework: string } | null;
  periods: { key: string; status: string; lockedBy: string | null; lockedAt: string | null }[];
  policies: SetupVersion[]; curves: SetupVersion[]; gl: SetupVersion[]; fx: SetupVersion[]; members: SetupMember[]; meId: string; role: string;
};
/** GET /api/leases/dashboard (N6, leases-reports.dto DashboardOut). */
export type DashboardDto = {
  currency: string;
  totals: { liability: string; rou: string; lastLiability: string | null; lastRou: string | null; active: number; limit: number | null };
  rundown: { month: string; liability: string; rou: string }[];
  next30: { amount: string; count: number; due: string | null };
  untranslated?: string[];
  expiring: { id: string; code: string; name: string; counterparty: string; end: string; liability: string }[];
  period: { key: string; status: string; started: boolean; steps: CloseStep[] } | null;
  inbox: { waiting: number; submitted: number };
};

/* ---------- view helpers ---------- */
export type LeaseStatus = "approved" | "modified" | "expiring" | "pending" | "draft" | "terminated";
export const num = (s: string | null | undefined) => (s == null || s === "" ? 0 : Number(s));
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "2026-10" → "Oct 2026"; "2026-10-31" → "31 Oct 2026". */
export function dateLabel(iso: string | null | undefined) {
  if (!iso) return "-";
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d ? `${Number(d)} ` : ""}${MON[Number(m) - 1] ?? m} ${y}`;
}
export const monthLong = (key: string) => new Date(`${key}-01T00:00:00Z`).toLocaleString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
/** "0.095" → 9.5 (percent). */
// an empty rate is "none" (the API answers "" when the curve has no points in the lease's currency), never 0%
/** Currencies offered for a lease and for the borrowing rate curve. */
export const CURRENCIES = ["USD", "EUR", "GBP", "RWF", "KES", "UGX", "TZS", "BIF", "CDF", "ZAR", "NGN", "GHS", "XOF", "XAF", "ETB", "AED", "CNY", "INR", "CHF", "JPY"];
export const pct = (ratio: string | null | undefined) => (ratio == null || ratio === "" ? null : Math.round(Number(ratio) * 1e6) / 1e4);
/** "9.5" (percent, as typed) → "0.095" by shifting the decimal point as text, no float maths. */
export function pctToRatio(s: string) {
  const [i, f = ""] = s.trim().split(".");
  const p = (i || "0").padStart(3, "0");
  return `${p.slice(0, -2).replace(/^0+(?=\d)/, "")}.${p.slice(-2)}${f}`;
}
export const ACTIVE: DtoStatus[] = ["approved", "modified", "expiring"];

/* ---------- register ---------- */
export type Lease = {
  id: string; code: string; name: string; counterparty: string; cls: string; assetClass: string; start: string; end: string; startIso: string | null; endIso: string | null;
  liability: number | null; rou: number | null; rate: number | null; status: LeaseStatus; active: boolean; rev: number; createdBy: string;
  /** Set only for a lease in another currency: its currency, and the amounts in yours (null until there is a closing rate). */
  fx: { currency: string; rate: number | null; liability: number | null; rou: number | null } | null;
  /** On the books (approved schedule); a preview otherwise, left out of the total. */
  onBooks: boolean;
};
export const toStatus = (s: string): LeaseStatus => (s === "submitted" || s === "in_review" ? "pending" : (["approved", "modified", "expiring", "draft", "terminated"].includes(s) ? s : "draft") as LeaseStatus);
export function toLease(r: RegisterRow, home = ""): Lease {
  const foreign = !!home && !!r.currency && r.currency !== home;
  return {
    fx: foreign ? { currency: r.currency!, rate: r.fxRate == null ? null : num(r.fxRate), liability: r.liabilityHome == null ? null : num(r.liabilityHome), rou: r.rouHome == null ? null : num(r.rouHome) } : null,
    id: r.id, code: r.code, name: r.name || "Untitled draft", counterparty: r.counterparty || "-", cls: r.assetClassLabel || r.assetClass, assetClass: r.assetClass,
    start: dateLabel(r.start), end: dateLabel(r.end), startIso: r.start, endIso: r.end,
    liability: r.liability == null ? null : num(r.liability), rou: r.rouAsset == null ? null : num(r.rouAsset), rate: pct(r.rate),
    status: toStatus(r.status), active: ACTIVE.includes(r.status), rev: r.rev, createdBy: r.createdBy, onBooks: r.onBooks ?? true,
  };
}
export const toRegister = (d: RegisterList) => ({
  leases: d.items.map((r) => toLease(r, d.currency)), total: d.total, totalLiability: num(d.totalLiability), currency: d.currency ?? "", untranslated: d.untranslated ?? [], counts: d.counts,
});

/** Register rows as CSV (export). Values stay the server's decimal strings. */
export function registerCsv(rows: RegisterRow[]) {
  const cols: (keyof RegisterRow)[] = ["code", "name", "counterparty", "assetClassLabel", "entity", "location", "start", "end", "liability", "rouAsset", "rate", "status", "createdBy", "currency", "fxRate", "liabilityHome", "rouHome"];
  const esc = (v: unknown) => { const s = v == null ? "" : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  return [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
}

/* ---------- schedule ---------- */
export type Row = { period: string; opening: number; interest: number; payment: number; closing: number; dep: number; rouOpening: number; rouClosing: number; hasEvent?: boolean; /** Written off the asset that period (negative: taken back). */ impairment?: number };
export const toRows = (rows: ScheduleRowDto[]): Row[] =>
  rows.map((r) => ({ period: dateLabel(r.month.slice(0, 7)), opening: num(r.liabOpening), interest: num(r.interest), payment: num(r.payments), closing: num(r.liabClosing), dep: num(r.depreciation), rouOpening: num(r.rouOpening), rouClosing: num(r.rouClosing), hasEvent: r.hasEvent, ...(r.impairment != null && { impairment: num(r.impairment) }) }));

/** The schedule of a sale and leaseback that isn't a sale (IFRS 16.103; IFRS for SMEs 23.51): no lease liability and no
 *  right-of-use asset, only the loan from the buyer, which the rent and any repurchase price repay. */
export const toLoanRows = (rows: ScheduleRowDto[]): Row[] =>
  toRows(rows).map((r, i) => ({ ...r, opening: num(rows[i - 1]?.slbClosing), interest: num(rows[i].slbInterest), payment: num(rows[i].slbPayments), closing: num(rows[i].slbClosing), dep: 0, rouOpening: 0, rouClosing: 0 }));
/** A version whose sale and leaseback isn't a sale. */
export const isLoan = (v?: Version) => (v?.terms?.saleLeaseback as { isSale?: boolean } | null | undefined)?.isSale === false;

/* ---------- lease detail ---------- */
export const latestVersion = (d: LeaseDetailDto) => [...d.versions].sort((a, b) => b.n - a.n)[0] as Version | undefined;
export const approvedVersion = (d: LeaseDetailDto) => [...d.versions].filter((v) => v.status === "approved").sort((a, b) => b.n - a.n)[0] as Version | undefined;
const EVENT_LABEL: Record<string, string> = { initial: "Lease started", index: "Inflation (CPI) update", term: "Extended or shortened", modification: "Rent or space changed", termination: "Ended early", sublease: "Sublet", sublease_end: "Sublease ended early", impairment: "Asset written down" };
export const eventLabel = (e: string) => EVENT_LABEL[e] ?? e;
/** The rent on a day: the last change that has started by then, or the first rent. A yearly rise in the contract isn't added. */
export function rentOn(rule: Record<string, unknown>, day: string): number | null {
  const steps = ((rule.amountSteps ?? []) as { from: string; amount: string }[]).filter((s) => s.from <= day).sort((a, b) => a.from.localeCompare(b.from));
  const amount = steps.at(-1)?.amount ?? rule.amount;
  return amount == null ? null : num(String(amount));
}
export function toDetail(d: LeaseDetailDto) {
  const v = approvedVersion(d) ?? latestVersion(d), t = (v?.terms ?? {}) as Record<string, unknown>, rule = (t.paymentRule ?? {}) as Record<string, unknown>;
  return {
    id: d.id, code: d.code, name: d.name || "Untitled draft", counterparty: d.counterparty || "-", cls: d.assetClassLabel || d.assetClass, location: d.location, currency: d.currency, rev: d.rev,
    status: toStatus(d.status), rawStatus: d.status, active: ACTIVE.includes(d.status as DtoStatus), draft: d.status === "draft",
    startIso: (t.commencementDate as string) || null, endIso: (t.endDate as string) || null,
    start: dateLabel(t.commencementDate as string), end: dateLabel(t.endDate as string), rate: pct(v?.rate?.value), rateSource: v?.rate?.source ?? null,
    payment: rentOn(rule, new Date().toISOString().slice(0, 10)), frequency: (rule.frequency as string) ?? null, timing: (rule.timing as string) ?? null,
    liability: v?.calculated?.liability == null ? null : num(v.calculated.liability), rou: v?.calculated?.rou == null ? null : num(v.calculated.rou),
    version: v?.n ?? 1, approvedAt: v?.decidedAt ?? null, approvedBy: v?.decidedBy?.name ?? null,
    versions: [...d.versions].sort((a, b) => a.n - b.n).map((x) => ({ id: x.id, n: x.n, label: eventLabel(x.event), status: toStatus(x.status === "in_review" ? "submitted" : x.status), at: x.decidedAt ?? x.submittedAt ?? x.createdAt, effective: x.effectiveDate, reason: x.reason })),
    docs: d.docs.map((f) => ({ id: f.id, name: f.name, size: fileSize(f.size), at: f.uploadedAt })),
    subleases: ((t.subleases ?? []) as Sublease[]),
  };
}
export type LeaseView = ReturnType<typeof toDetail>;
export const fileSize = (b: number | null | undefined) => (b == null ? "" : b < 1024 ? `${b} B` : b < 1048576 ? `${Math.round(b / 1024)} KB` : `${(b / 1048576).toFixed(1)} MB`);

/* ---------- close ---------- */
export const STEP_LABEL: Record<string, string> = { cutoff: "Cut-off", rates: "Rates", events: "Review events", generate: "Generate journals", matching: "Match payments", reconcile: "Reconcile", approve: "Approve", post: "Post" };
export const currentPeriod = (ps?: Period[]) => ps?.find((p) => p.status !== "locked")?.key ?? ps?.at(-1)?.key;
export function toClose(c: CloseDto) {
  const done = c.steps.filter((s) => s.status === "done" || s.status === "warning").length;
  const cur = c.steps.findIndex((s) => s.status === "todo");
  return {
    ...c, long: monthLong(c.period), label: dateLabel(c.period), locked: c.periodStatus === "locked", done, total: c.steps.length,
    current: c.periodStatus === "locked" ? c.steps.length : cur < 0 ? done : cur,
    paymentsTotal: num(c.paymentsTotal), paymentsFx: num(c.paymentsFx ?? "0"), paymentsVariable: num(c.paymentsVariable ?? "0"),
    unresolved: c.payments.filter((p) => p.match !== "matched" && !p.resolution).length,
  };
}
export type CloseView = ReturnType<typeof toClose>;
const cents = (xs: string[]) => xs.reduce((t, x) => t + Math.round(num(x) * 100), 0);
export const toJournal = (b: Batch) => ({
  id: b.code, period: b.period, status: b.status, lines: b.lines, erpRef: b.erpRef, postedAt: b.postedAt,
  rows: b.accounts.map((a) => ({ account: `${a.glAccount} · ${a.label || a.account}`, dr: num(a.debit), cr: num(a.credit) })),
  total: num(b.total), // server total; the cent sums below are only the balance check
  balanced: cents(b.accounts.map((a) => a.debit)) === cents(b.accounts.map((a) => a.credit)),
});
export type JournalView = ReturnType<typeof toJournal>;

/* ---------- overview ---------- */
export type Overview = {
  currency: string; liability: number | null; rou: number | null; lastLiability: number | null; lastRou: number | null; active: number; limit: number | null;
  rundown: { label: string; liability: number; rou: number }[]; next30: { amount: number; count: number; due: string | null } | null;
  expiring: { id: string; code: string; name: string; counterparty: string; end: string; liability: number }[];
  period: { key: string; label: string; status: string; steps: CloseStep[] } | null; inbox: { waiting: number; submitted: number } | null;
  /** Lease currencies left out of the totals until their exchange rates are in Settings. */
  untranslated: string[];
};
export function fromDashboard(d: DashboardDto): Overview {
  return {
    currency: d.currency, liability: num(d.totals.liability), rou: num(d.totals.rou),
    lastLiability: d.totals.lastLiability == null ? null : num(d.totals.lastLiability), lastRou: d.totals.lastRou == null ? null : num(d.totals.lastRou), active: d.totals.active, limit: d.totals.limit,
    rundown: d.rundown.map((r) => ({ label: dateLabel(r.month.slice(0, 7)), liability: num(r.liability), rou: num(r.rou) })),
    next30: { amount: num(d.next30.amount), count: d.next30.count, due: d.next30.due },
    expiring: d.expiring.map((e) => ({ ...e, end: dateLabel(e.end), liability: num(e.liability) })),
    period: d.period ? { key: d.period.key, label: dateLabel(d.period.key), status: d.period.status, steps: d.period.steps } : null, inbox: d.inbox,
    untranslated: d.untranslated ?? [],
  };
}
/** Fallback when /leases/dashboard 404s (older server): portfolio read model + close + inbox. No rundown (that needs the server). */
export function composeOverview(p: Portfolio | undefined, close: CloseDto | undefined, periodKey: string | undefined, inbox: InboxDto | undefined): Overview {
  const o = p?.overview;
  return {
    currency: p?.currency ?? "USD", liability: o ? num(o.liability) : null, rou: o ? num(o.rou) : null, lastLiability: null, lastRou: null, active: o?.active ?? 0, limit: null, rundown: [],
    next30: o ? { amount: num(o.due30), count: o.due30Count, due: null } : null,
    expiring: (o?.expiries ?? []).map(([id, code, name, counterparty, end, liability]) => ({ id, code, name, counterparty, end: dateLabel(end), liability: num(liability) })),
    period: periodKey ? { key: periodKey, label: dateLabel(periodKey), status: close?.periodStatus ?? "open", steps: close?.steps ?? [] } : null,
    inbox: inbox ? { waiting: inbox.waiting.length, submitted: inbox.submitted.length } : null,
    untranslated: [],
  };
}
