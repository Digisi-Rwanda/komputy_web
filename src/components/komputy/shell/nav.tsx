import {
  Activity, Boxes, Building2, Calculator, CircleHelp, Cpu, CreditCard, FileClock, FileText, HeartPulse, House,
  Inbox, LayoutGrid, Lock, Settings, ShieldCheck, Users, type LucideIcon,
} from "lucide-react";
import type { ComponentType } from "react";
import type { SidebarNavGroup, SidebarNavItem } from "@/components/blocks/app-shell/app-sidebar";
import { isActive } from "@/lib/nav";
import type { NavItem } from "@/types/ui";

// lib/nav.ts icon strings to lucide icons.
const ICONS: Record<string, LucideIcon> = {
  hub: LayoutGrid, ecl: Calculator, leases: FileText, "credit-score": CreditCard, ifrs17: ShieldCheck,
  users: Users, services: Boxes, settings: Settings, audit: FileClock, help: CircleHelp,
  home: House, workspaces: Building2, requests: Inbox, engines: Cpu, health: HeartPulse, activity: Activity,
};

const Pill = ({ children, tone = "neutral" }: { children: string; tone?: "neutral" | "warning" }) => (
  <span className={tone === "warning" ? "rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-300 ring-1 ring-inset ring-amber-400/30" : "bg-bg-subtle text-content-subtle rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ring-inset ring-white/10"}>
    {children}
  </span>
);

const SoonBadge = () => (
  <span className="text-content-subtle flex items-center gap-1"><Lock className="size-3" aria-hidden /><Pill>Soon</Pill></span>
);

/** NavItem[] to sidebar items; `trial` marks top-level hrefs whose service is on trial. */
export function toItems(nav: NavItem[], trial: string[] = []): SidebarNavItem[] {
  return nav.map((n) => ({
    name: n.label,
    href: n.href,
    icon: (n.icon ? ICONS[n.icon] : undefined) as ComponentType<{ className?: string }> | undefined,
    badge: n.badge === "Soon" ? <SoonBadge /> : n.badge ? <Pill>{n.badge}</Pill> : trial.includes(n.href) ? <Pill tone="warning">Trial</Pill> : undefined,
    items: n.children ? toItems(n.children) : undefined,
  }));
}

/** Most specific nav href matching the current path (so the right child lights up). */
export function activeHrefFor(path: string, groups: SidebarNavGroup[]) {
  const all = groups.flatMap((g) => g.items.flatMap((i) => [i, ...(i.items ?? [])]));
  return all
    .filter((i) => path === i.href || isActive(path, i.href))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
}
