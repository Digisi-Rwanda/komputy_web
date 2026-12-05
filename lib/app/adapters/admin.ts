// DTOs mirror komputy_server/api/src/modules/{members,workspaces,audit,entitlements,catalog}/*.dto.ts.
export type EclRole = "none" | "viewer" | "analyst" | "reviewer";
export type LeasesRole = "none" | "viewer" | "preparer" | "reviewer" | "poster";
export type MemberDto = { id: string; name: string; initials: string; email: string; title?: string; workspaceRole: "owner" | "admin" | "member"; ecl: EclRole; leases: LeasesRole; mfa: boolean; status: "active" | "invited" | "disabled"; lastActive: string };
export type SecurityDto = {
  policy: { requireMfa: boolean; timeoutHours: number; idleSignout: boolean; domains: string[]; supportPolicy: "ask" | "auto" | "never"; withoutMfa: number };
  pending: unknown; sessions: unknown[];
};
export type EntitlementDto = { service: string; state: string; trialEndsAt?: string; quota?: { used: number; limit: number; unit: string } };
export type CurrentWorkspaceDto = {
  id: string; name: string; legalName: string; initial: string; logo?: string; country: string; currency: string; entitlements: EntitlementDto[];
  status: string; slug: string; fiscalYearEnd: string; cadence: string; region: string; timezone: string; createdAt: string; owner: string | null;
  closeRequestedAt: string | null; purgeOn: string | null; accountManager: { name: string; email: string } | null;
};
export type SeatsDto = { used: number; invited: number; limit: number | null };
export type InvitedDto = { sent: number; skipped: { email: string; reason: "already_member" }[] };
export type ExportQueuedDto = { queued: true; email: string };
export const SKIP_REASON: Record<string, string> = { already_member: "Already a member" };
export const skipReason = (r: string) => SKIP_REASON[r] ?? r.replace(/_/g, " ");
/** "4 active · 1 invited", plus " of 10" when the plan caps seats. */
export const seatsLabel = (s: SeatsDto) => `${s.used}${s.limit != null ? ` of ${s.limit}` : ""} active · ${s.invited} invited`;
export type PlanDto = { name: string; price: string; unit: string; detail: string; cta: string; featured: boolean };
export type AuditEventDto = { id: string; at: string; actor: string; initials: string; action: string; object: string; service: string; staff: boolean; actorId: string | null; requestId: string | null; ip: string | null; userAgent: string | null; before: unknown; after: unknown };
export type AuditPageDto = { items: AuditEventDto[]; nextCursor: string | null; total: number };

export type ProfileInput = { name: string; legalName: string; country: string; currency: string; fiscalYearEnd: string; cadence: string };
export type AuditRow = { id: string; ts: string; actor: string; system: boolean; action: string; object: string; service: string; ip: string };
export type ProductRow = { service: string; name: string; state: string; chip: ["active" | "trial_ended" | "soon" | "pending", string]; quota?: { used: number; limit: number; unit: string }; trialEndsAt?: string; href: string };

const fmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Kigali" });
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Kigali" });
export const dateLabel = (iso: string | null | undefined) => (iso ? day.format(new Date(iso)) : "");

export const toProfileInput = (w: CurrentWorkspaceDto): ProfileInput => ({ name: w.name, legalName: w.legalName, country: w.country, currency: w.currency, fiscalYearEnd: w.fiscalYearEnd, cadence: w.cadence });

export const toAuditRow = (e: AuditEventDto): AuditRow => ({
  id: e.id, ts: fmt.format(new Date(e.at)), actor: e.actor, system: !e.actorId, action: e.action, object: e.object, service: e.service, ip: e.ip ?? "",
});

const PRODUCT: Record<string, [string, string]> = { ecl: ["Expected Credit Loss", "/ecl"], leases: ["Lease Accounting", "/leases"], "credit-score": ["Credit Score", "/locked/credit-score"], ifrs17: ["IFRS 17", "/locked/ifrs17"] };
const CHIP: Record<string, ProductRow["chip"]> = { active: ["active", "Active"], trial: ["active", "Trial"], "trial-expired": ["trial_ended", "Trial ended"], "coming-soon": ["soon", "Soon"] };
export const toProducts = (rows: EntitlementDto[]): ProductRow[] =>
  rows.map((e) => ({ service: e.service, chip: CHIP[e.state] ?? ["pending", e.state.replace(/-/g, " ")], name: PRODUCT[e.service]?.[0] ?? e.service, href: PRODUCT[e.service]?.[1] ?? "/hub", state: e.state, quota: e.quota, trialEndsAt: e.trialEndsAt }));

/** Owner first, then active, invited, disabled; name within each. */
const RANK = { active: 0, invited: 1, disabled: 2 } as const;
export const sortMembers = (rows: MemberDto[]) =>
  [...rows].sort((a, b) => Number(b.workspaceRole === "owner") - Number(a.workspaceRole === "owner") || RANK[a.status] - RANK[b.status] || a.name.localeCompare(b.name));
