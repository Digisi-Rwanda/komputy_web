// DTO → view mapping for the shell, notifications and activity. Pure; checked by shell.test.ts against contracts/recorded.
import type { Entitlement, ServiceId } from "@/types/domain";

// ---- shell
export type MyWorkspace = { workspace: { id: string; name: string; initial: string }; role: string; workspaceRole: string; suspended: boolean; closing: boolean };
export type SecurityPolicy = { requireMfa: boolean; timeoutHours: number; idleSignout: boolean; domains: string[]; supportPolicy: string; withoutMfa: number };
export type RunLite = { id: string; ref: string; name: string; status: string };

/** "Kivu Commercial Bank" → "KCB"; one word → first 4 letters. */
export const shortName = (name: string) => {
  const w = name.trim().split(/\s+/).filter(Boolean);
  return (w.length > 1 ? w.map((x) => x[0]).join("").slice(0, 4) : (w[0] ?? "").slice(0, 4)).toUpperCase();
};

/** Product routes the workspace can't open: coming soon, or not in the entitlement list at all. */
export const lockedServices = (ents: Entitlement[]): Set<ServiceId> => {
  const all: ServiceId[] = ["ecl", "leases", "credit-score", "ifrs17"];
  const by = new Map(ents.map((e) => [e.service, e.state]));
  return new Set(all.filter((s) => { const st = by.get(s); return !st || st === "coming-soon" || st === "locked"; }));
};

// ---- dates (Africa/Kigali)
const TZ = "Africa/Kigali";
const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TZ });
export const relTime = (iso: string, now = new Date()) => {
  const s = Math.max(0, (now.getTime() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: TZ });
};
export const dayGroup = (iso: string, now = new Date()): "today" | "yesterday" | "earlier" => {
  const k = dayKey(new Date(iso));
  if (k === dayKey(now)) return "today";
  return k === dayKey(new Date(now.getTime() - 86400_000)) ? "yesterday" : "earlier";
};

// ---- notifications
export type NotificationKind = "runs" | "leases" | "access" | "workspace" | "security";
export type NotificationDto = { id: string; kind: NotificationKind; title: string; meta: string; at: string; read: boolean; action?: string; href?: string };
export type NotificationListDto = { items: NotificationDto[]; muted: NotificationKind[]; unread: number };
export type NotificationView = {
  id: string; group: "today" | "yesterday" | "earlier"; kind: NotificationKind; icon: "file" | "download" | "check" | "warn" | "user" | "x" | "key" | "undo";
  tone: "blue" | "ok" | "warn" | "bad"; title: string; sub: string; action?: string; href?: string; unread: boolean;
};

// G6: the server sends new-route hrefs. Fallback only, for old-app paths it still emits (e.g. /admin/services) or stored rows it missed.
const HREF_MAP: [RegExp, string][] = [[/^\/admin\/services/, "/admin/plan"], [/^\/ecl\/runs\/([^/]+)\/summary$/, "/ecl/runs/$1"]];
export const fixHref = (h?: string) => h && HREF_MAP.reduce((a, [re, to]) => a.replace(re, to), h);

const look = (n: NotificationDto): Pick<NotificationView, "icon" | "tone"> => {
  const t = n.title.toLowerCase();
  if (/fail|error/.test(t)) return { icon: "x", tone: "bad" };
  if (/return/.test(t)) return { icon: "undo", tone: "warn" };
  if (/ended|expir|ends|due|suspend/.test(t)) return { icon: "warn", tone: "warn" };
  if (/report|ready.*\(|download|export/.test(t)) return { icon: "download", tone: "ok" };
  if (/signed off|approved|complete|posted|locked/.test(t)) return { icon: "check", tone: "ok" };
  if (n.kind === "access" || n.kind === "security") return { icon: "key", tone: "blue" };
  if (n.kind === "workspace") return { icon: "user", tone: "blue" };
  return { icon: "file", tone: "blue" };
};

export const toNotification = (n: NotificationDto, now = new Date()): NotificationView => ({
  id: n.id, group: dayGroup(n.at, now), kind: n.kind, ...look(n), title: n.title,
  sub: [n.meta, relTime(n.at, now)].filter(Boolean).join(" · "), action: n.action, href: fixHref(n.href), unread: !n.read,
});

// Copied from komputy_server/api/src/domain/notify-events.ts: [event, label, app default, email default, lock note].
type EventRow = [string, string, boolean, boolean, string?];
export const EVENT_GROUPS: [string, EventRow[]][] = [
  ["Runs", [["completed", "Completed", true, false], ["failed", "Failed", true, true], ["signoff", "Awaiting my sign off", true, true, "Required for reviewers"]]],
  ["Leases", [["approvals", "Approvals", true, true], ["close", "Close steps due", true, true], ["alerts", "Alerts (expiries, payments)", true, false]]],
  ["Workspace", [["joined", "Member joined", true, false], ["role", "Role changed", true, true], ["invites", "Invites", true, false]]],
  ["Access", [["trial", "Trial started / ending / ended", true, true], ["service", "Service activated / suspended", true, true], ["requests", "Request updates", true, true]]],
  ["Security", [["device", "New device sign in", true, true, "Always on for your safety"], ["pw", "Password or MFA changed", true, true, "Always on for your safety"], ["support", "Support session started/ended", true, true, "Always on for your safety"]]],
];
const SECURITY = new Set(["device", "pw", "support"]);
const locked = (ev: string, ch: "app" | "email") => SECURITY.has(ev) || (ev === "signoff" && ch === "email");

export type PrefsDto = { matrix: Record<string, boolean>; digest: "off" | "daily" | "weekly"; muted: string[] };
export type PrefCell = { cell: string; on: boolean; locked: boolean };
export type PrefsView = { groups: { group: string; rows: { id: string; label: string; note?: string; app: PrefCell; email: PrefCell }[] }[]; digest: PrefsDto["digest"]; muted: { kind: NotificationKind; name: string; muted: boolean }[] };

export const MUTABLE: [NotificationKind, string][] = [["runs", "Expected Credit Loss runs"], ["leases", "Lease Accounting"], ["access", "Access & trials"], ["workspace", "Workspace"]];

export const toPrefs = (p: PrefsDto): PrefsView => {
  const cell = (ev: string, ch: "app" | "email", def: boolean): PrefCell => ({ cell: `${ev}:${ch}`, locked: locked(ev, ch), on: locked(ev, ch) || (p.matrix[`${ev}:${ch}`] ?? def) });
  return {
    groups: EVENT_GROUPS.map(([group, rows]) => ({ group, rows: rows.map(([id, label, a, e, note]) => ({ id, label, note, app: cell(id, "app", a), email: cell(id, "email", e) })) })),
    digest: p.digest,
    muted: MUTABLE.map(([kind, name]) => ({ kind, name, muted: p.muted.includes(kind) })),
  };
};

// ---- activity
export type EventDto = { id: string; at: string; actor: string; initials: string; action: string; object: string; service: string; staff: boolean; actorId: string | null; requestId: string | null; ip: string | null; userAgent: string | null; before: unknown; after: unknown };
export type ActivityPage = { items: EventDto[]; nextCursor: string | null; total: number };
export type ActivityView = {
  id: string; ts: string; when: string; actor: string; initials: string; system: boolean; staff: boolean; action: string; object: string; objectHref?: string;
  service: string; ip: string; requestId: string | null; userAgent: string | null; before: Record<string, unknown> | null; after: Record<string, unknown> | null;
};

const ULID = /^[0-9A-HJKMNP-TV-Z]{26}$/;
const objHref = (service: string, object: string) =>
  /^RUN-\d+$/.test(object) || (service === "ECL" && ULID.test(object)) ? `/ecl/runs/${object}` : service === "Leases" && ULID.test(object) ? `/leases/${object}` : undefined;
const obj = (v: unknown) => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : v == null ? null : { value: v });

export const toEvent = (e: EventDto): ActivityView => {
  const d = new Date(e.at);
  return {
    id: e.id,
    ts: `${d.toLocaleString("en-GB", { day: "2-digit", month: "short", timeZone: "UTC" })} ${d.toISOString().slice(11, 19)}`,
    when: `${d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" })} ${d.toISOString().slice(11, 19)} UTC`,
    actor: e.actor, initials: e.initials, system: !e.actorId, staff: e.staff, action: e.action, object: e.object, objectHref: objHref(e.service, e.object),
    service: e.service, ip: e.ip ?? "-", requestId: e.requestId, userAgent: e.userAgent, before: obj(e.before), after: obj(e.after),
  };
};

// ---- hub / home
export type ServiceStateDto = Entitlement["state"];
export type ProductChip = "active" | "trial_ended" | "soon";
export const productChip = (st?: ServiceStateDto): ProductChip =>
  st === "active" || st === "trial" ? "active" : st === "trial-expired" || st === "expired" || st === "suspended" || st === "requested" ? "trial_ended" : "soon";

export const PRODUCTS: { id: ServiceId; code: string; name: string; art: string; href: string; body: string }[] = [
  { id: "ecl", code: "IFRS 9", name: "Expected Credit Loss", art: "bars", href: "/ecl", body: "Stage loans, compute PD, LGD and EAD, and sign off provisions under IFRS 9." },
  { id: "leases", code: "IFRS 16", name: "Lease Accounting", art: "building", href: "/leases", body: "Account for leases, measure lease liabilities and right-of-use assets, and generate compliant reporting under IFRS 16." },
  { id: "credit-score", code: "Credit Score Modeling", name: "Credit Risk & Scoring", art: "gauge", href: "/locked/credit-score", body: "Build, calibrate and deploy credit scorecards to support credit assessment, pricing and portfolio monitoring." },
  { id: "ifrs17", code: "IFRS 17", name: "Insurance Contracts", art: "shield", href: "/locked/ifrs17", body: "Measure, account for and report insurance contracts in compliance with IFRS 17." },
];

export type RunDto = { id: string; ref: string; name: string; reportingDate: string; status: string; totalEcl: string | null; deltaVsPrior: string | null; coverage: string | null; stages: { stage: 1 | 2 | 3; ecl: string; share: string; loans: number }[]; signedOffAt: string | null };
export type LatestView = { id: string; ref: string; name: string; total: number; deltaPct: number | null; coverage: number | null; share: Record<1 | 2 | 3, number> };
/** Shares and delta arrive as fractions; the UI shows percents. */
export const toLatest = (r: RunDto | null | undefined): LatestView | null =>
  !r || r.totalEcl == null ? null : {
    id: r.id, ref: r.ref, name: r.name, total: Number(r.totalEcl),
    deltaPct: r.deltaVsPrior == null ? null : Number(r.deltaVsPrior) * 100,
    coverage: r.coverage == null ? null : Number(r.coverage) * 100,
    share: { 1: 0, 2: 0, 3: 0, ...Object.fromEntries(r.stages.map((s) => [s.stage, Number(s.share) * 100])) } as Record<1 | 2 | 3, number>,
  };

export type AttentionDto = { id: string; service: string; title: string; meta: string; status: [string, string]; age: string; href: string; action: string };
export type AttentionView = { id: string; title: string; sub: string; tone: "blue" | "bad" | "warn"; icon: "file" | "alert" | "clock"; href: string; action: string; primary: boolean };
export const toAttention = (a: AttentionDto, i: number): AttentionView => {
  const t = a.status[0];
  return {
    id: a.id, title: a.title, sub: [a.meta, a.age && `${a.age} ago`].filter(Boolean).join(" · "),
    tone: t === "negative" || t === "bad" ? "bad" : t === "warning" || t === "warn" ? "warn" : "blue",
    icon: t === "negative" || t === "bad" ? "alert" : t === "warning" || t === "warn" ? "clock" : "file",
    href: fixHref(a.href) ?? "/hub", action: a.action, primary: i === 0,
  };
};

export type OnboardingDto = { done: string[]; dismissed: boolean; welcomed: boolean; tourStep: number | null; sampleRun: "none" | "running" | "done"; collapsed: string[] };
export type ChecklistItem = { id: string; label: string; done: boolean; action?: string; href?: string };
/** Checklist ids match the old app's data/checklist.ts so server progress carries over. */
export const toChecklist = (o: OnboardingDto, user: { emailVerified: boolean; mfa: boolean }, ecl: boolean): ChecklistItem[] => {
  const d = new Set(o.done);
  const items: ChecklistItem[] = [
    { id: "verify-email", label: "Verify your email", done: user.emailVerified || d.has("verify-email"), action: "Resend", href: "/verify-email-pending" },
    { id: "profile", label: "Confirm company profile", done: d.has("profile"), action: "Review", href: "/admin/profile" },
    { id: "invite", label: "Invite your team", done: d.has("invite"), action: "Invite", href: "/admin/members" },
    { id: "mfa", label: "Turn on two step verification", done: user.mfa || d.has("mfa"), href: "/account/security" },
  ];
  if (ecl) items.push(
    { id: "ecl-segments", label: "Define segments", done: d.has("ecl-segments"), action: "Define", href: "/ecl/setup" },
    { id: "ecl-collateral", label: "Add collateral types", done: d.has("ecl-collateral"), action: "Add", href: "/ecl/setup" },
    { id: "ecl-first-run", label: "Run your first calculation", done: d.has("ecl-first-run"), action: "Start", href: "/ecl/get-started" },
  );
  return items;
};

export type TrendDto = { runId: string; month: string; reportingDate: string; s1: string; s2: string; s3: string; total: string }[];
export const toTrend = (t: TrendDto) => t.map((r) => ({ id: r.runId, month: r.month, s1: Number(r.s1), s2: Number(r.s2), s3: Number(r.s3), total: Number(r.total) }));

export type PeriodDto = { key: string; status: string; closeStarted: boolean; batchCode: string | null };

// Product copy for unreleased services (marketing content, not workspace data).
export const SOON = {
  "credit-score": { features: ["Scorecard build from your loan history", "Calibration to PD bands used by IFRS 9", "Monitoring: PSI, Gini and override rates"], eta: "Q2 2027" },
  ifrs17: { features: ["GMM, PAA and VFA measurement", "CSM roll-forward by portfolio and cohort", "IFRS 17 disclosures and journals"], eta: "Q3 2027" },
} as const;
export type SoonId = keyof typeof SOON;

