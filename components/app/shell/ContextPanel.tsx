"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, Lock } from "lucide-react";
import { cn } from "@/lib/cn";
import { useCurrentWorkspace, useLockedServices, useMyWorkspaces, useSwitchWorkspace, useUnreadCount } from "@/lib/hooks/shell";
import { SearchInput } from "../atoms/Field";
import { Menu } from "../molecules/Overlays";
import { activeHref, navFor, withLive } from "./nav";

/** 232px panel: workspace switcher, search ("/" focuses it), grouped nav. */
export function ContextPanel({ onNavigate, className }: { onNavigate?: () => void; className?: string }) {
  const path = usePathname();
  const router = useRouter();
  const [q, setQ] = useState("");
  const workspace = useCurrentWorkspace();
  const mine = useMyWorkspaces();
  const switchTo = useSwitchWorkspace();
  const locked = useLockedServices();
  const unread = useUnreadCount();
  const groups = navFor(path)
    .map((g) => ({ ...g, items: withLive(g.items, locked, unread).filter((i) => i.label.toLowerCase().includes(q.trim().toLowerCase())) }))
    .filter((g) => g.items.length);
  const active = activeHref(path, groups.flatMap((g) => g.items.map((i) => i.href)));
  return (
    <nav aria-label="Section" className={cn("flex w-[232px] shrink-0 flex-col border-r border-line bg-rail", className)}>
      <div className="p-3 pb-0">
        <Menu
          align="start"
          className="w-[208px]"
          items={[...mine.map(({ workspace: w }) => ({ label: w.id === workspace.id ? `${w.name} ✓` : w.name, onSelect: () => w.id !== workspace.id && switchTo(w.id) })), "separator", { label: "New workspace", onSelect: () => router.push("/new-workspace") }]}
          trigger={
            <button type="button" className="flex w-full items-center gap-2.5 p-1.5 text-left hover:bg-fill focus-visible:outline-2 focus-visible:outline-blue">
              <span className="grid size-8 place-items-center bg-tile font-ui text-sm font-medium text-white">{workspace.initial}</span>
              <span className="min-w-0 flex-1 font-ui leading-tight">
                <span className="block truncate text-[0.82rem] font-medium text-ink">{workspace.name}</span>
                <span className="block text-xs text-subtle">{workspace.role}</span>
              </span>
              <ChevronDown aria-hidden strokeWidth={1.5} className="size-4 text-body" />
            </button>
          }
        />
        <SearchInput id="panel-search" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Escape" && (setQ(""), e.currentTarget.blur())} className="mt-3" />
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-4">
        {groups.map((g) => (
          <div key={g.label} className="mb-5">
            <p className="mb-1.5 flex items-center gap-2 px-2 font-mono text-[0.66rem] font-medium tracking-[0.08em] text-ink uppercase">
              <span aria-hidden className="size-1.5 bg-blue" />
              {g.label}
            </p>
            <ul>
              {g.items.map((it) => {
                const on = it.href === active;
                const body = (
                  <>
                    <it.icon strokeWidth={1.5} className="size-[18px] shrink-0" />
                    <span className="flex-1 truncate">{it.label}</span>
                    {it.locked && (
                      <span className="flex items-center gap-1 font-mono text-[0.6rem] tracking-[0.05em] text-subtle">
                        <Lock aria-hidden className="size-3" strokeWidth={1.75} /> <span className="border border-line-2 px-1">SOON</span>
                      </span>
                    )}
                    {it.count != null && <span className="grid h-5 min-w-5 place-items-center bg-off-wash px-1 font-mono text-[0.64rem] text-body tabular-nums">{it.count}</span>}
                  </>
                );
                const cls = cn("relative flex h-9 items-center gap-3 px-2.5 font-ui text-[0.85rem] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue", on ? "bg-wash text-blue before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-blue" : "text-body hover:bg-white hover:text-ink", it.locked && "text-subtle hover:text-subtle");
                return (
                  <li key={it.href}>
                    {it.locked ? (
                      <span aria-disabled className={cls}>{body}</span>
                    ) : (
                      <Link href={it.href} aria-current={on ? "page" : undefined} onClick={onNavigate} className={cls}>{body}</Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        {!groups.length && <p className="px-2 font-ui text-sm text-subtle">No matches for “{q}”</p>}
      </div>
    </nav>
  );
}
