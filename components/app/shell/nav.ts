import { BookOpen, CalendarCheck, Download, Inbox, Mail } from "lucide-react";
import { Activity, BarChart3, Bell, Building2, FileText, Gauge, GitCompare, Home, LayoutGrid, Calculator, PlusSquare, Settings, Shield, ShieldCheck, ListChecks, ScrollText } from "lucide-react";
import type { ServiceId } from "@/types/domain";

export type NavItem = { label: string; href: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }>; locked?: boolean; count?: number; service?: ServiceId };
export type NavGroup = { label: string; items: NavItem[] };

export const RAIL: NavItem[] = [
  { label: "Product Hub", href: "/hub", icon: LayoutGrid },
  { label: "Expected Credit Loss", href: "/ecl", icon: Calculator, service: "ecl" },
  { label: "Lease Accounting", href: "/leases", icon: Building2, service: "leases" },
  { label: "Credit Score", href: "/locked/credit-score", icon: Gauge, service: "credit-score" },
  { label: "IFRS 17", href: "/locked/ifrs17", icon: ShieldCheck, service: "ifrs17" },
];

const HUB: NavGroup[] = [
  { label: "Overview", items: [{ label: "Product Hub", href: "/hub", icon: LayoutGrid }, { label: "Home", href: "/home", icon: Home }] },
  {
    label: "Products",
    items: [
      { label: "Expected Credit Loss", href: "/ecl", icon: FileText, service: "ecl" },
      { label: "Lease Accounting", href: "/leases", icon: FileText, service: "leases" },
      { label: "Credit Score", href: "/locked/credit-score", icon: Gauge, service: "credit-score" },
      { label: "IFRS 17", href: "/locked/ifrs17", icon: Shield, service: "ifrs17" },
    ],
  },
  {
    label: "Workspace",
    items: [
      { label: "Activity", href: "/activity", icon: Activity },
      { label: "Notifications", href: "/notifications", icon: Bell },
      { label: "Admin", href: "/admin", icon: Settings },
    ],
  },
];

const ECL: NavGroup[] = [
  { label: "Overview", items: [{ label: "Overview", href: "/ecl", icon: LayoutGrid }] },
  {
    label: "Runs",
    items: [
      { label: "Runs", href: "/ecl/runs", icon: ListChecks },
      { label: "New run", href: "/ecl/runs/new", icon: PlusSquare },
      { label: "Results", href: "/ecl/results", icon: BarChart3 },
      { label: "Compare", href: "/ecl/compare", icon: GitCompare },
    ],
  },
  { label: "Reporting", items: [{ label: "Reports", href: "/ecl/reports", icon: ScrollText }] },
  { label: "Configure", items: [{ label: "Setup", href: "/ecl/setup", icon: Settings }] },
];

const LEASES: NavGroup[] = [
  {
    label: "Leases",
    items: [
      { label: "Overview", href: "/leases", icon: LayoutGrid },
      { label: "Register", href: "/leases/register", icon: ListChecks },
      { label: "New lease", href: "/leases/new", icon: PlusSquare },
      { label: "Imports", href: "/leases/imports", icon: Download },
      { label: "Intake", href: "/leases/intake", icon: Inbox },
      { label: "Inbox", href: "/leases/inbox", icon: Mail },
    ],
  },
  { label: "Period", items: [{ label: "Close", href: "/leases/close", icon: CalendarCheck }, { label: "Journals", href: "/leases/journals", icon: BookOpen }] },
  { label: "Reporting", items: [{ label: "Reports", href: "/leases/reports", icon: ScrollText }] },
  { label: "Configure", items: [{ label: "Setup", href: "/leases/setup", icon: Settings }] },
];

/** Locks come from the session's entitlements; the unread count is live. */
export const withLive = (items: NavItem[], locked: Set<ServiceId>, unread = 0): NavItem[] =>
  items.map((i) => ({ ...i, locked: !!i.service && locked.has(i.service), count: i.href === "/notifications" && unread ? unread : i.count }));

export const navFor = (path: string) => (path.startsWith("/ecl") ? ECL : path === "/leases" || path.startsWith("/leases/") ? LEASES : HUB);

/** Most specific nav href that prefixes the path wins (so /ecl/runs/new beats /ecl/runs). */
export const activeHref = (path: string, hrefs: string[]) =>
  hrefs.filter((h) => path === h || path.startsWith(h + "/")).sort((a, b) => b.length - a.length)[0];

const LABELS: Record<string, string> = {
  hub: "Product Hub", home: "Home", ecl: "Expected Credit Loss", runs: "Runs", new: "New run", pd: "PD", lgd: "LGD", ead: "EAD", review: "Review", compute: "Compute",
  results: "Results", exceptions: "Exceptions", audit: "Audit", loans: "Loans", corporate: "Corporate", sme: "SME", retail: "Retail", mortgage: "Mortgage", compare: "Compare", reports: "Reports", setup: "Setup", notifications: "Notifications", activity: "Activity",
  leases: "Lease Accounting", admin: "Admin", account: "Account", "get-started": "Get started", "app-kit": "App kit",
  members: "Members", security: "Security", profile: "Profile", plan: "Products & plan", danger: "Danger zone", appearance: "Appearance",
};

const LEASE_LABELS: Record<string, string> = { new: "New lease", register: "Register", close: "Close", journals: "Journals", imports: "Imports", intake: "Intake", inbox: "Inbox" };

/** Breadcrumb from the path: /ecl/runs/RUN-0142 → Expected Credit Loss / Runs / RUN-0142. */
export const crumbsFor = (path: string) =>
  path.split("/").filter(Boolean).map((seg, i, all) => ({ label: (all[0] === "leases" && LEASE_LABELS[seg]) || (LABELS[seg] ?? decodeURIComponent(seg)), href: "/" + all.slice(0, i + 1).join("/") }));
