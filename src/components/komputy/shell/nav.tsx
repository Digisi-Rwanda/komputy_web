import {
  Activity,
  BarChart3,
  BookOpen,
  BookText,
  Boxes,
  Building2,
  Calculator,
  CalendarCheck,
  CircleHelp,
  CirclePlus,
  Cpu,
  CreditCard,
  FileBarChart,
  FileClock,
  FileText,
  HeartPulse,
  House,
  Inbox,
  LayoutDashboard,
  LayoutGrid,
  ListChecks,
  Lock,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Upload,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { ComponentType } from "react";
import type {
  SidebarNavGroup,
  SidebarNavItem,
  SidebarSection,
} from "@/components/blocks/app-shell/app-sidebar";
import { isActive } from "@/lib/nav";
import type { NavItem } from "@/types/ui";

// lib/nav.ts icon strings to lucide icons.
const ICONS: Record<string, LucideIcon> = {
  hub: LayoutGrid,
  ecl: Calculator,
  leases: FileText,
  "credit-score": CreditCard,
  ifrs17: ShieldCheck,
  users: Users,
  services: Boxes,
  settings: Settings,
  audit: FileClock,
  help: CircleHelp,
  home: House,
  workspaces: Building2,
  requests: Inbox,
  engines: Cpu,
  health: HeartPulse,
  activity: Activity,
  overview: LayoutDashboard,
  runs: ListChecks,
  new: CirclePlus,
  results: BarChart3,
  reports: FileBarChart,
  setup: SlidersHorizontal,
  register: BookOpen,
  imports: Upload,
  close: CalendarCheck,
  journals: BookText,
};
const icon = (n?: string) =>
  (n ? ICONS[n] : undefined) as
    ComponentType<{ className?: string }> | undefined;

export const Pill = ({
  children,
  tone = "neutral",
}: {
  children: string;
  tone?: "neutral" | "warning" | "brand";
}) => (
  <span
    className={
      tone === "warning"
        ? "rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-300 ring-1 ring-inset ring-amber-400/30"
        : tone === "brand"
          ? "rounded-full bg-brand-400/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-300 ring-1 ring-inset ring-brand-400/30"
          : "rounded-full bg-white/[0.06] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white/80 ring-1 ring-inset ring-white/15"
    }
  >
    {children}
  </span>
);

const SoonBadge = () => (
  <span className="flex items-center gap-1 text-white/40">
    <Lock className="size-3" aria-hidden />
    <Pill>Soon</Pill>
  </span>
);

/** NavItem[] to panel items; `trial` marks hrefs whose service is on trial. */
export function toItems(
  nav: NavItem[],
  trial: string[] = [],
): SidebarNavItem[] {
  return nav.map((n) => ({
    name: n.label,
    href: n.href,
    icon: icon(n.icon),
    badge:
      n.badge === "Soon" ? (
        <SoonBadge />
      ) : n.badge ? (
        <Pill tone="brand">{n.badge}</Pill>
      ) : trial.includes(n.href) ? (
        <Pill tone="warning">Trial</Pill>
      ) : undefined,
  }));
}

/** Children grouped by their `group` label, keeping first-seen order. */
function grouped(children: NavItem[]): SidebarNavGroup[] {
  const out: SidebarNavGroup[] = [];
  for (const c of children) {
    const g =
      out.find((x) => x.name === c.group) ??
      out[out.push({ name: c.group, items: [] }) - 1];
    g.items.push(...toItems([c]));
  }
  return out;
}

/** Workspace app: Hub, each product, then workspace admin (Help lives in the rail footer). */
export function workspaceSections(
  nav: NavItem[],
  admin: NavItem[],
  trial: string[],
): SidebarSection[] {
  const [hub, ...products] = nav;
  const onTrial = (href: string) => trial.includes(href);
  return [
    {
      id: "hub",
      name: hub.label,
      href: hub.href,
      icon: icon(hub.icon)!,
      groups: [
        { name: "Overview", items: toItems([hub]) },
        { name: "Products", items: toItems(products, trial) },
      ],
    },
    ...products.map((p): SidebarSection => {
      const locked = p.badge === "Soon";
      return {
        id: p.icon ?? p.href,
        name: p.label,
        href: p.href,
        icon: icon(p.icon)!,
        locked,
        status: locked ? "Coming soon" : onTrial(p.href) ? "Trial" : undefined,
        chip: locked ? (
          <Pill>Soon</Pill>
        ) : onTrial(p.href) ? (
          <Pill tone="warning">Trial</Pill>
        ) : undefined,
        groups: p.children
          ? grouped(p.children)
          : [
              {
                name: "Overview",
                items: [
                  { name: "Overview", href: p.href, icon: LayoutDashboard },
                ],
              },
            ],
        note: locked ? (
          <div className="mt-1 rounded-2xl bg-white/[0.04] p-4 ring-1 ring-inset ring-white/[0.08]">
            <span className="mb-3 flex size-8 items-center justify-center rounded-full bg-brand-400/15 text-brand-300">
              <Lock className="size-4" aria-hidden />
            </span>
            <p className="text-sm font-medium text-white">Coming soon</p>
            <p className="mt-1 text-[13px] leading-5 text-white/55">
              {p.label} is in development. Open the overview to request early
              access.
            </p>
          </div>
        ) : undefined,
      };
    }),
    {
      id: "workspace",
      name: "Workspace",
      href: admin[0].href,
      icon: Building2,
      groups: [
        {
          name: "Admin",
          items: toItems(admin.filter((a) => a.icon !== "help")),
        },
      ],
    },
  ];
}

/** Platform console: overview, tenants, system, audit. */
export function platformSections(nav: NavItem[]): SidebarSection[] {
  const by = (...hrefs: string[]) =>
    toItems(nav.filter((n) => hrefs.includes(n.href)));
  const requests = nav.find((n) => n.href === "/platform/requests");
  return [
    {
      id: "overview",
      name: "Overview",
      href: "/platform",
      icon: House,
      groups: [{ items: by("/platform") }],
    },
    {
      id: "tenants",
      name: "Tenants",
      href: "/platform/workspaces",
      icon: Building2,
      dot: !!requests?.badge,
      groups: [
        {
          name: "Tenants",
          items: by("/platform/workspaces", "/platform/requests"),
        },
        {
          name: "Commercial",
          items: by("/platform/services", "/platform/users"),
        },
      ],
    },
    {
      id: "system",
      name: "System",
      href: "/platform/engines",
      icon: Cpu,
      groups: [
        { name: "System", items: by("/platform/engines", "/platform/health") },
      ],
    },
    {
      id: "audit",
      name: "Audit",
      href: "/platform/audit",
      icon: FileClock,
      groups: [{ items: by("/platform/audit") }],
    },
  ];
}

/** Most specific nav href matching the current path (so the right page lights up). */
export function activeHrefFor(path: string, sections: SidebarSection[]) {
  const all = sections.flatMap((s) => s.groups.flatMap((g) => g.items));
  return all
    .filter((i) => path === i.href || isActive(path, i.href))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
}
