// P41/P42 fixtures: workspace members, invites, workspace security, Aline's account security.
// shortcut: returns fixtures, swap the bodies for `apiFetch(<endpoint>)` when the API is connected.
import { activity, me, people, products, quota, workspace } from "../fixtures.ts";

export type ServiceRole = "preparer" | "reviewer" | "viewer" | "admin" | "none";
export type Member = {
  id: string; name: string; email: string;
  role: "Owner" | "Admin" | "Member";
  ecl: ServiceRole | null; leases: ServiceRole | null;
  mfa: "authenticator" | "not_set" | null;
  status: "active" | "invited" | "disabled";
  note?: string; you?: boolean;
};

const p = people;
export const members: Member[] = [
  { id: p.aline.id, name: p.aline.name, email: p.aline.email, role: "Owner", ecl: "preparer", leases: "admin", mfa: "not_set", status: "active", you: true },
  { id: p.jean.id, name: p.jean.name, email: p.jean.email, role: "Admin", ecl: "reviewer", leases: "reviewer", mfa: "authenticator", status: "active" },
  { id: p.eric.id, name: p.eric.name, email: p.eric.email, role: "Member", ecl: "preparer", leases: "reviewer", mfa: "authenticator", status: "active" },
  { id: p.patrick.id, name: p.patrick.name, email: p.patrick.email, role: "Member", ecl: "preparer", leases: "viewer", mfa: "not_set", status: "active", note: "Joined 2 Dec" },
  { id: "u_grace", name: "Grace Mukamana", email: "grace.m@kivubank.rw", role: "Member", ecl: "viewer", leases: null, mfa: null, status: "invited", note: "Sent 3 Dec · expires 10 Dec" },
  { id: "u_david", name: "David Kayitare", email: "d.kayitare@kivubank.rw", role: "Member", ecl: null, leases: null, mfa: null, status: "disabled" },
];
export const seats = { used: 5, limit: 10 };
export const workspaceSecurity = { requireMfa: true, sessionHours: 12, domains: ["kivubank.rw"], sso: false };

export const backupCodes = ["4K7Q-92MD", "T8XA-0PLE", "R2HV-6YNC", "M9WB-3JKT", "Z5FE-81QR", "C3UD-7XGN", "H6PL-04VS", "Y1NA-5TEM", "B8QJ-2WRC", "F4ZK-9HDU"];
export const mfaSecret = "JBSW Y3DP EHPK 3PXP"; // shown under the QR for manual entry
export const sessions = [
  { id: "s1", device: "Chrome on Ubuntu", kind: "laptop" as const, location: "Kigali, RW", ip: "41.186.•.••", last: "now", current: true },
  { id: "s2", device: "Safari on iPhone", kind: "phone" as const, location: "Kigali, RW", ip: "41.186.•.••", last: "3 Dec 08:12" },
  { id: "s3", device: "Edge on Windows", kind: "desktop" as const, location: "Huye, RW", ip: "196.12.•.••", last: "28 Nov 17:40" },
];
export const securityEvents = [
  { id: "e2", label: "Signed in · Chrome on Ubuntu", at: "09:31", icon: "signin" as const },
  { id: "e3", label: "Password changed", at: "12 Sep", icon: "lock" as const },
];

export const getMembers = async () => ({ members, seats, security: workspaceSecurity, workspace }); // GET /api/workspaces/current/members + /api/workspaces/current/security
export const getAccountSecurity = async () => ({ me, workspace, passwordChanged: "12 Sep 2026", sessions, events: securityEvents, backupCodes, secret: mfaSecret, requireMfa: workspaceSecurity.requireMfa }); // GET /api/account/security + /api/account/sessions

export const workspaceProfile = { name: workspace.name, slug: "kivu-commercial-bank", currency: workspace.currency, country: "Rwanda", timezone: "Africa/Kigali (UTC+2)", fiscalYearEnd: "31 Dec", created: "14 Mar 2026" };
export const plan = { name: "Professional", cycle: "Annual", renews: "14 Mar 2027", seats, runs: quota, storage: { used: 3.4, limit: 25 } };
export const invoices = [
  { id: "INV-2026-0311", date: "14 Mar 2026", amount: 18000, status: "paid" as const },
  { id: "INV-2026-0607", date: "7 Jun 2026", amount: 1200, status: "paid" as const, note: "2 extra seats" },
];
export const accountProfile = { name: me.name, email: me.email, title: "Head of Credit Risk", phone: "+250 788 000 142", language: "English" };

export const getWorkspaceProfile = async () => ({ profile: workspaceProfile, workspace }); // GET /api/workspaces/current
export const getPlan = async () => ({ plan, products, invoices }); // GET /api/billing/subscription + /api/billing/invoices
export const getAudit = async () => ({ events: activity }); // GET /api/workspaces/current/audit-log
export const getDanger = async () => ({ workspace, admins: members.filter((m) => m.role === "Admin" && m.status === "active") }); // GET /api/workspaces/current/members?role=admin
export const getAccountProfile = async () => ({ profile: accountProfile, me, workspace }); // GET /api/account/profile

// Section tabs live here (not in the client Section.tsx) so server pages can read them.
export const ADMIN_TABS = [["Profile", "profile"], ["Members", "members"], ["Security", "security"], ["Products & plan", "plan"], ["Audit log", "audit"], ["Danger zone", "danger"]] as const;
export const ACCOUNT_TABS = [["Profile", "profile"], ["Security", "security"], ["Appearance", "appearance"], ["Notifications", "notifications"]] as const;
export const ADMIN_SECTIONS = ADMIN_TABS.map((t) => t[1]) as string[];
export const ACCOUNT_SECTIONS = ACCOUNT_TABS.map((t) => t[1]).filter((s) => s !== "notifications") as string[];
