"use client";
import { createContext, use, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import * as D from "@radix-ui/react-dialog";
import { Bell, ChevronsLeft, ChevronsRight, CircleHelp, FileText, Menu as MenuIcon, Search, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { useSession } from "@/lib/auth/session";
import { useCurrentWorkspace, useLockedServices, useUnreadCount } from "@/lib/hooks/shell";
import { useLeaseRaw } from "@/lib/hooks/leases";
import { Avatar } from "../atoms/Misc";
import { LogoMark } from "@/components/atoms/Logo";
import { GUTTER, Floating } from "../atoms/Frame";
import { Kbd } from "../atoms/Numbers";
import { Tooltip } from "../atoms/Tooltip";
import { Banner } from "../molecules/Cards";
import { Overlay } from "../molecules/Overlays";
import { Toaster } from "../molecules/Toast";
import { CommandPalette } from "./CommandPalette";
import { ContextPanel } from "./ContextPanel";
import { UserMenu } from "./UserMenu";
import { RAIL as RAIL_ALL, activeHref, crumbsFor, withLive } from "./nav";

type Shell = { openPalette: () => void; toggleShortcuts: () => void };
const ShellCtx = createContext<Shell>({ openPalette: () => {}, toggleShortcuts: () => {} });
/** Lets pages open the palette or the shortcut panel. */
export const useShell = () => use(ShellCtx);

const ICON_BTN = "relative grid size-9 place-items-center text-body hover:bg-fill hover:text-ink focus-visible:outline-2 focus-visible:outline-blue";
/** Same button on the navy rail: light-teal icons, white on hover. */
const RAIL_BTN = "relative grid size-9 place-items-center text-rail-icon hover:bg-navy-2 hover:text-white focus-visible:outline-2 focus-visible:outline-brand-light";
const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

function BellLink({ className, rail }: { className?: string; rail?: boolean }) {
  const unreadCount = useUnreadCount();
  return (
    <Link href="/notifications" aria-label={`Notifications, ${unreadCount} unread`} className={cn(rail ? RAIL_BTN : ICON_BTN, className)}>
      <Bell strokeWidth={1.5} className="size-[18px]" />
      {unreadCount > 0 && <span className="absolute top-0.5 right-0.5 grid size-4 place-items-center bg-coral-ink font-mono text-[0.58rem] text-white tabular-nums">{unreadCount > 99 ? "99" : unreadCount}</span>}
    </Link>
  );
}

/** The signed-in frame: 60px rail, 232px context panel, 56px top bar, banner stack, tinted gutters. */
export function AppShell({ children, banners }: { children: React.ReactNode; banners?: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const wizard = path.startsWith("/ecl/runs/new");
  const [pref, setPref] = useState(false);
  const [wizardOpen, setWizardOpen] = useState(false);
  const collapsed = wizard ? !wizardOpen : pref;
  const toggle = () => (wizard ? setWizardOpen(!wizardOpen) : setPref(!pref));
  const [palette, setPalette] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [keys, setKeys] = useState(false);
  const chord = useRef<{ k: string; t: number } | null>(null);
  const session = useSession();
  const me = session.user;
  const workspace = useCurrentWorkspace();
  const policy = session.data?.policy;
  const RAIL = withLive(RAIL_ALL, useLockedServices());
  const signOut = async () => { await session.signOut(); router.push("/sign-in"); };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") return e.preventDefault(), setPalette((o) => !o);
      if (e.metaKey || e.ctrlKey || e.altKey || typing(e.target) || document.querySelector("[role=dialog],[role=menu]")) return;
      const k = e.key.toLowerCase();
      const prev = chord.current && Date.now() - chord.current.t < 1000 ? chord.current.k : null;
      chord.current = { k, t: Date.now() };
      if (prev === "g" && k === "h") return router.push("/hub");
      if (prev === "g" && k === "r") return router.push("/ecl/runs");
      if (prev === "g" && k === "i") return router.push("/admin/members?invite=1");
      if (k === "n") return router.push("/ecl/runs/new");
      if (k === "?") return setKeys((o) => !o);
      if (k === "escape") return setKeys(false);
      if (k === "/") {
        const el = document.getElementById("panel-search");
        e.preventDefault();
        if (el?.offsetParent) el.focus();
        else setPalette(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  // a lease page's last crumb is its code, not the server id in the URL (the same query the page loads, so no extra request)
  const leaseId = /^\/leases\/([0-9A-HJKMNP-TV-Z]{26})(?:\/|$)/.exec(path)?.[1] ?? "";
  const leaseCode = useLeaseRaw(leaseId).data?.code;
  const crumbs = crumbsFor(path).map((c) => (leaseCode && c.label === leaseId ? { ...c, label: leaseCode } : c));
  const railActive = activeHref(path, RAIL.map((r) => r.href));

  return (
    <ShellCtx value={{ openPalette: () => setPalette(true), toggleShortcuts: () => setKeys((o) => !o) }}>
      <div className="flex h-dvh bg-white font-ui text-ink">
        <div className="flex min-w-0 flex-1 overflow-hidden bg-white">
          {/* rail */}
          <nav aria-label="Products" className="hidden w-[60px] md:flex shrink-0 flex-col items-center gap-1 border-r border-navy bg-navy py-3">
            <Link href="/hub" aria-label="Komputy home" className="mb-3 grid size-10 place-items-center bg-blue text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue">
              <LogoMark className="h-4" />
            </Link>
            {RAIL.map((r) => {
              const on = r.href === railActive;
              const cls = cn("relative grid size-11 place-items-center focus-visible:outline-2 focus-visible:outline-brand-light", on ? "bg-blue text-white before:absolute before:inset-y-0 before:-left-2 before:w-0.5 before:bg-brand-light" : "text-rail-icon hover:bg-navy-2 hover:text-white", r.locked && "text-rail-icon/40 hover:bg-transparent hover:text-rail-icon/40");
              const icon = <r.icon strokeWidth={1.5} className="size-[22px]" />;
              return (
                <Tooltip key={r.href} side="right" content={r.locked ? `${r.label} · soon` : r.label}>
                  {r.locked ? <span tabIndex={0} aria-disabled aria-label={`${r.label}, coming soon`} className={cls}>{icon}</span> : <Link href={r.href} aria-label={r.label} aria-current={on ? "page" : undefined} className={cls}>{icon}</Link>}
                </Tooltip>
              );
            })}
            <span className="mt-auto" />
            <Tooltip side="right" content={collapsed ? "Expand panel" : "Collapse panel"}>
              <button type="button" onClick={toggle} aria-label={collapsed ? "Expand panel" : "Collapse panel"} aria-expanded={!collapsed} className={cn(RAIL_BTN, "hidden lg:grid")}>
                {collapsed ? <ChevronsRight strokeWidth={1.5} className="size-[18px]" /> : <ChevronsLeft strokeWidth={1.5} className="size-[18px]" />}
              </button>
            </Tooltip>
            <Tooltip side="right" content="Docs">
              <Link href="/updates" aria-label="Docs" className={RAIL_BTN}><FileText strokeWidth={1.5} className="size-[18px]" /></Link>
            </Tooltip>
            <Tooltip side="right" content="Keyboard shortcuts (?)">
              <button type="button" aria-label="Help and shortcuts" onClick={() => setKeys((o) => !o)} className={RAIL_BTN}><CircleHelp strokeWidth={1.5} className="size-[18px]" /></button>
            </Tooltip>
            <BellLink rail />
            <UserMenu side="right" onShortcuts={() => setKeys(true)} className="mt-1 outline-brand-light" />
          </nav>

          {/* context panel: inline ≥1024, drawer below */}
          {!collapsed && <ContextPanel className="hidden lg:flex" />}
          <D.Root open={drawer} onOpenChange={setDrawer}>
            <D.Portal>
              <Overlay />
              <D.Content aria-describedby={undefined} className="fixed inset-y-0 left-0 z-50 flex outline-none motion-safe:animate-fade-in lg:hidden">
                <D.Title className="sr-only">Navigation</D.Title>
                {/* phones (<md) have no rail, so the drawer carries the product tiles and account links too (P43 "Menu") */}
                <div className="flex w-[min(calc(100vw-2.5rem),360px)] flex-col border-r border-line bg-white md:w-auto">
                  <div className="flex h-14 shrink-0 items-center justify-between border-b border-line pr-2 pl-4 md:hidden">
                    <span className="flex items-center gap-2 font-mono text-[0.72rem] font-medium tracking-[0.06em] uppercase"><span aria-hidden className="size-2 bg-blue" />Menu</span>
                    <D.Close aria-label="Close navigation" className={ICON_BTN}><X strokeWidth={1.5} className="size-[18px]" /></D.Close>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5 border-b border-line p-3 md:hidden">
                    {RAIL.map((r) => {
                      const on = r.href === railActive;
                      const cls = cn("grid h-16 place-items-center content-center gap-1 border px-1 text-center font-ui text-[0.66rem] leading-tight focus-visible:outline-2 focus-visible:outline-blue", on ? "border-line-blue bg-wash text-blue" : "border-line text-body", r.locked && "text-subtle");
                      const body = <><r.icon strokeWidth={1.5} className="size-5" />{r.label.replace("Expected Credit Loss", "ECL").replace("Lease Accounting", "Leases").replace("Product ", "")}</>;
                      return r.locked ? <span key={r.href} aria-disabled aria-label={`${r.label}, coming soon`} className={cls}>{body}</span> : <Link key={r.href} href={r.href} onClick={() => setDrawer(false)} aria-current={on ? "page" : undefined} className={cls}>{body}</Link>;
                    })}
                  </div>
                  <ContextPanel onNavigate={() => setDrawer(false)} className="min-h-0 w-full flex-1 border-r-0 md:w-[232px]" />
                  <div className="grid gap-0.5 border-t border-line p-3 md:hidden">
                    <Link href="/account/security" onClick={() => setDrawer(false)} className="flex items-center gap-3 p-1.5 hover:bg-fill focus-visible:outline-2 focus-visible:outline-blue">
                      <Avatar name={me.name} size={32} tone="grey" />
                      <span className="min-w-0 flex-1 leading-tight"><span className="block truncate text-sm text-ink">{me.name}</span><span className="block truncate text-xs text-body">{me.email}</span></span>
                    </Link>
                    <button type="button" onClick={signOut} className="h-9 px-1.5 pt-2 text-left font-mono text-[0.72rem] tracking-[0.05em] text-blue uppercase hover:underline">Sign out</button>
                  </div>
                </div>
              </D.Content>
            </D.Portal>
          </D.Root>

          <div className="flex min-w-0 flex-1 flex-col">
            <header className="flex h-14 shrink-0 items-center gap-3 border-b border-line px-4 lg:px-6">
              <button type="button" aria-label="Open navigation" onClick={() => setDrawer(true)} className={cn(ICON_BTN, "lg:hidden")}><MenuIcon strokeWidth={1.5} className="size-[18px]" /></button>
              <Link href="/hub" aria-label="Komputy home" className="flex min-w-0 flex-1 items-center gap-2 font-mono text-[0.8rem] tracking-[0.06em] text-ink uppercase md:hidden">
                <span className="grid size-7 place-items-center bg-blue text-white"><LogoMark className="h-3" /></span>{workspace.short}
              </Link>
              <nav aria-label="Breadcrumb" className="hidden min-w-0 flex-1 items-center gap-2 text-[0.9rem] md:flex">
                <span aria-hidden className="size-2 shrink-0 bg-blue" />
                <ol className="flex min-w-0 items-center gap-2">
                  {crumbs.map((c, i) => (
                    <li key={c.href} className="flex min-w-0 items-center gap-2">
                      {i > 0 && <span aria-hidden className="text-line-2">/</span>}
                      {i === crumbs.length - 1 ? <span aria-current="page" className="truncate text-ink">{c.label}</span> : <Link href={c.href} className="truncate text-subtle hover:text-ink">{c.label}</Link>}
                    </li>
                  ))}
                </ol>
              </nav>
              <button type="button" onClick={() => setPalette(true)} className="hidden h-9 w-64 items-center gap-2.5 border border-line-2 px-3 text-left text-sm text-subtle hover:border-ink/40 focus-visible:outline-2 focus-visible:outline-blue md:flex">
                <Search aria-hidden strokeWidth={1.5} className="size-4 text-body" />
                <span className="flex-1">Search anything…</span>
                <Kbd>⌘K</Kbd>
              </button>
              <button type="button" aria-label="Search" onClick={() => setPalette(true)} className={cn(ICON_BTN, "hidden sm:grid md:hidden")}><Search strokeWidth={1.5} className="size-[18px]" /></button>
              <BellLink className="border border-line-2" />
              <button type="button" aria-label="Help and shortcuts" onClick={() => setKeys((o) => !o)} className={cn(ICON_BTN, "hidden border border-line-2 md:grid")}><CircleHelp strokeWidth={1.5} className="size-[18px]" /></button>
              <UserMenu onShortcuts={() => setKeys(true)} />
            </header>

            <div className="flex min-h-0 flex-1">
              <span aria-hidden className={cn("hidden w-3 shrink-0 border-r border-line md:block", GUTTER)} />
              <main id="main" className="relative min-w-0 flex-1 overflow-y-auto">
                <div className="grid gap-2 px-4 pt-4 empty:hidden lg:px-6">
                  {banners ?? (path.startsWith("/account/security") || !session.data || session.data.user.mfa ? null :
                    <Banner tone="info" closable action={<Link href="/account/security" className="font-mono text-[0.72rem] tracking-[0.05em] text-blue uppercase hover:underline">Set up</Link>}>
                      <b>Turn on two step verification.</b> {policy?.requireMfa ? "Your workspace requires it to sign off runs and post journals." : "It protects your account and is needed to sign off runs and post journals."}
                    </Banner>
                  )}
                </div>
                <div key={path} className="relative p-4 motion-safe:animate-rise-in lg:p-6">{children}</div>
              </main>
              <span aria-hidden className={cn("hidden w-3 shrink-0 border-l border-line md:block", GUTTER)} />
            </div>
          </div>
        </div>
      </div>

      <CommandPalette open={palette} onOpenChange={setPalette} />
      {keys && (
        <div role="dialog" aria-label="Keyboard shortcuts" className="fixed bottom-6 left-20 z-[60] motion-safe:animate-pop-in">
          <Floating className="flex flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 text-sm">
            <span className="flex items-center gap-2 font-mono text-[0.66rem] font-medium tracking-[0.08em] uppercase"><span aria-hidden className="size-1.5 bg-blue" />Keyboard</span>
            {[["⌘K", "Command"], ["/", "Search"], ["G H", "Hub"], ["G R", "Runs"], ["N", "New run"], ["?", "This panel"]].map(([k, l]) => (
              <span key={k} className="flex items-center gap-2">
                <span className="flex gap-0.5">{k.split(" ").map((x) => <Kbd key={x}>{x}</Kbd>)}</span>
                {l}
              </span>
            ))}
            <button type="button" aria-label="Close shortcuts" onClick={() => setKeys(false)} className="grid size-7 place-items-center text-body hover:text-ink"><X strokeWidth={1.5} className="size-4" /></button>
          </Floating>
        </div>
      )}
      <Toaster />
    </ShellCtx>
  );
}
