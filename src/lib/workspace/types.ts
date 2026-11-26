// Response shapes of the workspace-area API (mirrors backend *.dto.ts Out schemas).
import type { Tone } from "@/types/ui";
import type { Workspace } from "@/types/domain";

export type Account = { name: string; title: string; email: string; emailVerified: boolean; phone: string; locale: string; timeZone: string; numberFormat: string; photo: string | null; mfa: boolean; passwordChanged: string; appearance: Record<string, unknown> };
export type MySession = { id: string; name: string; mobile: boolean; current: boolean; lastSeen: string };
export type Mine = { workspace: Workspace & { status?: string }; role: string; workspaceRole: "owner" | "admin" | "member"; suspended: boolean; closing: boolean }[];
export type CurrentWorkspace = Workspace & { status: string; slug: string; fiscalYearEnd: string; cadence: string; region: string; timezone: string; createdAt: string; owner: string | null; closeRequestedAt: string | null; purgeOn: string | null; accountManager: { name: string; email: string } | null };
export type Attention = { id: string; service: "ecl" | "leases" | "workspace"; title: string; meta: string; status: [Tone, string]; age: string; href: string; action: string };
export type SupportSession = { id: string; who: string; time: string; status: string; actions: number; live: boolean; until: string | null };
export type WorkspaceSecurity = {
  policy: { requireMfa: boolean; timeoutHours: number; idleSignout: boolean; domains: string[]; supportPolicy: "ask" | "auto" | "never"; withoutMfa: number };
  pending: { id: string; who: string; reason: string; minutes: number; age: string } | null;
  sessions: SupportSession[];
};
export type ServiceCard = { id: "ecl" | "leases"; name: string; state: string; tone: Tone; dates: string; meters: [string, number, number][]; watermark: boolean; clientMessage: string | null };
export type Services = { cards: ServiceCard[]; notEnabled: string[]; history: [string, Tone, string, string][]; accountManager: { name: string; email: string } | null; waitlist: string[] };
export type AccessRequest = { id: string; who: string; initials: string; title: string; meta: string; age: string; kind: "grant" | "role" | "service"; status: "open" | "approved" | "declined" | "forwarded"; note?: string; current: string; requested: string };
export type NotificationKind = "runs" | "leases" | "access" | "workspace" | "security";
export type AppNotification = { id: string; kind: NotificationKind; title: string; meta: string; at: string; read: boolean; action?: string; href?: string };
export type NotificationList = { items: AppNotification[]; muted: NotificationKind[]; unread: number };
export type NotificationPrefs = { matrix: Record<string, boolean>; digest: "off" | "daily" | "weekly"; muted: string[] };
export type AuditEvent = { id: string; at: string; actor: string; initials: string; action: string; object: string; service: string; staff: boolean; actorId: string | null; requestId: string | null; ip: string | null; userAgent: string | null; before: unknown; after: unknown };
export type AuditPage = { items: AuditEvent[]; nextCursor: string | null; total: number };
export type AuditFilter = { limit?: number; before?: string; service?: string; actor?: string; q?: string };
export type Onboarding = { done: string[]; dismissed: boolean; welcomed: boolean; tourStep: number | null; sampleRun: "none" | "running" | "done"; collapsed: string[] };
