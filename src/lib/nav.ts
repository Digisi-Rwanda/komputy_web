import type { NavItem } from "@/types/ui";

// Single source of truth for app + platform navigation (sidebar, breadcrumbs, command palette).
export const APP_NAV: NavItem[] = [
  { label: "Product Hub", href: "/hub", icon: "hub" },
  {
    label: "Expected Credit Loss", href: "/ecl", icon: "ecl",
    children: [
      { label: "Overview", href: "/ecl", icon: "overview", group: "Overview" },
      { label: "Runs", href: "/ecl/runs", icon: "runs", group: "Runs" },
      { label: "New run", href: "/ecl/runs/new", icon: "new", group: "Runs" },
      { label: "Results", href: "/ecl/results", icon: "results", group: "Runs" },
      { label: "Reports", href: "/ecl/reports", icon: "reports", group: "Reporting" },
      { label: "Setup", href: "/ecl/setup/segments", icon: "setup", group: "Configure" },
    ],
  },
  {
    label: "Lease Accounting", href: "/leases", icon: "leases",
    children: [
      { label: "Overview", href: "/leases", icon: "overview", group: "Overview" },
      { label: "Register", href: "/leases/register", icon: "register", group: "Operations" },
      { label: "Inbox", href: "/leases/inbox", icon: "requests", group: "Operations" },
      { label: "New lease", href: "/leases/new", icon: "new", group: "Operations" },
      { label: "Month end close", href: "/leases/close", icon: "close", group: "Close" },
      { label: "Journals", href: "/leases/journals", icon: "journals", group: "Close" },
      { label: "Reports", href: "/leases/reports", icon: "reports", group: "Reporting" },
      { label: "Setup", href: "/leases/setup", icon: "setup", group: "Configure" },
    ],
  },
  { label: "Credit Score Modeling", href: "/locked/credit-score", icon: "credit-score", badge: "Soon" },
  { label: "IFRS 17", href: "/locked/ifrs17", icon: "ifrs17", badge: "Soon" },
];

// Workspace administration (Platform Blueprint: Users & Access, Subscriptions, Settings, Audit Logs).
export const APP_NAV_FOOTER: NavItem[] = [
  { label: "Users & Access", href: "/admin/members", icon: "users" },
  { label: "Subscriptions", href: "/admin/services", icon: "services" },
  { label: "Settings", href: "/admin/profile", icon: "settings" },
  { label: "Audit Logs", href: "/admin/audit-log", icon: "audit" },
  { label: "Help", href: "/contact?topic=support", icon: "help" },
];

export const PLATFORM_NAV: NavItem[] = [
  { label: "Overview", href: "/platform", icon: "home" },
  { label: "Workspaces", href: "/platform/workspaces", icon: "workspaces" },
  { label: "Requests", href: "/platform/requests", icon: "requests", badge: "6" },
  { label: "Services & plans", href: "/platform/services", icon: "services" },
  { label: "Users", href: "/platform/users", icon: "users" },
  { label: "Engines", href: "/platform/engines", icon: "engines" },
  { label: "Health", href: "/platform/health", icon: "health" },
  { label: "Audit", href: "/platform/audit", icon: "audit" },
];

export const MARKETING_NAV: NavItem[] = [
  { label: "Services", href: "/#products" },
  { label: "Pricing", href: "/pricing" },
  { label: "Security", href: "/security" },
  { label: "Updates", href: "/updates" },
];

export const TABS = {
  run: ["summary", "results", "exceptions", "reconciliation", "inputs", "methodology", "outputs", "audit"],
  eclSetup: ["segments", "collateral", "thresholds", "templates"],
  lease: ["summary", "schedule", "journals", "events", "documents", "audit"],
  admin: ["overview", "members", "services", "requests", "profile", "security", "audit-log", "danger-zone"],
  account: ["profile", "security", "notifications", "appearance", "workspaces"],
  platformWorkspace: ["summary", "services", "members", "usage", "requests", "support-access", "audit"],
} as const;

export const RUN_WIZARD_STEPS = ["setup", "pd", "lgd", "ead", "review", "compute", "sign-off"] as const;
export const LEASE_WIZARD_STEPS = ["contract", "terms", "payments", "rate", "judgements", "preview", "submit"] as const;

/** "danger-zone" -> "Danger zone" */
export const titleCase = (slug: string) => (slug.charAt(0).toUpperCase() + slug.slice(1)).replace(/-/g, " ");

export function isActive(pathname: string, href: string) {
  return pathname === href || (href !== "/ecl" && href !== "/leases" && pathname.startsWith(href + "/"));
}

const SECTION: Record<string, string> = { hub: "Product Hub", home: "Product Hub", ecl: "Expected Credit Loss", leases: "Lease Accounting", admin: "Admin", account: "Account", notifications: "Notifications", activity: "Activity", help: "Help", locked: "Products", platform: "Platform" };

/** Breadcrumb trail for the top bar from the path, using nav labels where known. */
export function crumbsFor(path: string): { label: string; href?: string }[] {
  const all = [...APP_NAV, ...APP_NAV_FOOTER, ...PLATFORM_NAV].flatMap((n) => [n, ...(n.children ?? [])]);
  const parts = path.split("/").filter(Boolean);
  return parts.map((p, i) => {
    const href = "/" + parts.slice(0, i + 1).join("/");
    const label = i === 0 ? SECTION[p] ?? titleCase(p) : all.find((n) => n.href === href)?.label ?? (/^[A-Z]{2,}-\d+/.test(p) ? p : titleCase(decodeURIComponent(p)));
    return { label, href: i < parts.length - 1 ? href : undefined };
  });
}

/**
 * Parent screen for the back arrow, from the path alone (works after refresh and on shared links).
 * Top-level destinations (sidebar items) return undefined: no arrow there.
 */
export function backFor(path: string): { href: string; label: string } | undefined {
  const rules: [RegExp, string, string][] = [
    [/^\/leases\/new\/.+/, "/leases/new", "New lease"],
    [/^\/leases\/register\/[^/]+/, "/leases/register", "Register"],
    [/^\/ecl\/runs\/new(\/|$)/, "/ecl/runs", "Runs"],
    [/^\/ecl\/runs\/[^/]+/, "/ecl/runs", "Runs"],
    [/^\/ecl\/compare$/, "/ecl/runs", "Runs"],
    [/^\/ecl\/sample$/, "/ecl", "Expected Credit Loss"],
    [/^\/locked\/[^/]+$/, "/hub", "Product Hub"],
    [/^\/account(\/|$)/, "/hub", "Product Hub"],
    [/^\/(notifications|activity)$/, "/hub", "Product Hub"],
    [/^\/platform\/workspaces\/[^/]+/, "/platform/workspaces", "Workspaces"],
  ];
  const r = rules.find(([re]) => re.test(path));
  return r ? { href: r[1], label: r[2] } : undefined;
}
