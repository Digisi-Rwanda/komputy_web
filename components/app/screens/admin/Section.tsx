"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, SearchX, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/app/atoms/Button";
import { Skeleton } from "@/components/app/atoms/Misc";
import { EmptyState } from "@/components/app/molecules/Cards";
import { ApiError } from "@/lib/api/client";

export const MONO = "font-mono text-[0.68rem] tracking-[0.05em] uppercase";
export const LINK = cn(MONO, "text-blue hover:underline focus-visible:outline-2 focus-visible:outline-blue");

import { ADMIN_TABS, ACCOUNT_TABS, ADMIN_SECTIONS, ACCOUNT_SECTIONS } from "./tabs";
import { useSession } from "@/lib/auth/session";
import { useMembers } from "@/lib/hooks/admin";
export { ADMIN_TABS, ACCOUNT_TABS, ADMIN_SECTIONS, ACCOUNT_SECTIONS };

/** Underline nav tabs (links, not role=tab): each section is its own URL. Scrolls sideways inside itself on phones. */
export function TabNav({ base, tabs, label, counts = {} }: { base: string; tabs: readonly (readonly [string, string])[]; label: string; counts?: Record<string, number> }) {
  const path = usePathname();
  return (
    <nav aria-label={label} className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0">
      <ul className="flex min-w-max gap-6 border-b border-line">
        {tabs.map(([text, seg]) => {
          // shortcut: account "Notifications" lives on the existing /notifications prefs sheet, reuse it until it gets its own page.
          const href = seg === "notifications" ? "/notifications?prefs=1" : `${base}/${seg}`;
          const on = path === `${base}/${seg}`;
          return (
            <li key={seg}>
              <Link href={href} aria-current={on ? "page" : undefined} className={cn("-mb-px flex h-10 items-center gap-1.5 border-b-2 text-sm focus-visible:outline-2 focus-visible:outline-blue", on ? "border-blue text-blue" : "border-transparent text-body hover:text-ink", seg === "danger" && !on && "text-bad")}>
                {text}
                {counts[seg] != null && <span className={cn("grid h-4.5 min-w-4.5 place-items-center px-1 font-mono text-[0.62rem] tabular-nums", on ? "bg-blue text-white" : "bg-off-wash text-body")}>{counts[seg]}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** "Workspace admin" head + tabs, on every /admin/* screen. */
export function AdminHead() {
  const workspace = useSession().workspace.name;
  const count = useMembers().data?.length;
  return (
    <header className="grid gap-5">
      <div className="flex items-start gap-4">
        <Link href="/hub" aria-label="Back to Product Hub" className="grid size-10 shrink-0 place-items-center border border-line-2 hover:border-ink focus-visible:outline-2 focus-visible:outline-blue"><ArrowLeft strokeWidth={1.5} className="size-4" /></Link>
        <div className="min-w-0">
          <h1 className="text-[1.75rem] leading-tight text-ink">Workspace admin</h1>
          <p className="mt-1 text-sm text-body">People, roles, security and plan for {workspace || "your workspace"}.</p>
        </div>
      </div>
      <TabNav base="/admin" tabs={ADMIN_TABS} label="Admin sections" counts={count != null ? { members: count } : {}} />
    </header>
  );
}

/** Card section with a mono label head. */
export function Panel({ title, action, children, className, id }: { title: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string; id: string }) {
  return (
    <section aria-labelledby={id} className={cn("border border-line bg-white", className)}>
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3">
        <h2 id={id} className="mr-auto flex items-center gap-2 font-mono text-[0.72rem] font-medium tracking-[0.06em] text-ink uppercase"><span aria-hidden className="size-2 bg-blue" />{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** One label / control row inside a Panel. */
export function SettingRow({ label, htmlFor, icon: Icon, children }: { label: React.ReactNode; htmlFor?: string; icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>; children: React.ReactNode }) {
  const L = htmlFor ? "label" : "p";
  return (
    <div className="grid items-center gap-3 border-b border-line p-4 last:border-b-0 md:grid-cols-[16rem_1fr]">
      <L htmlFor={htmlFor} className="flex items-center gap-3 text-sm text-ink">{Icon && <Icon aria-hidden strokeWidth={1.5} className="size-4 shrink-0" />}{label}</L>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function SectionLoading() {
  return (
    <div aria-busy className="grid gap-6" role="status" aria-label="Loading">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-4 w-96 max-w-full" />
      <Skeleton className="h-10 w-full" />
      {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-14 w-full" />)}
    </div>
  );
}

export function SectionError({ reset }: { reset: () => void }) {
  return <EmptyState icon={TriangleAlert} title="This page didn't load" actions={<Button variant="primary" onClick={reset}>Try again</Button>}>Nothing was changed. If it keeps happening, check your connection.</EmptyState>;
}

export function SectionNotFound({ base, label }: { base: string; label: string }) {
  return <EmptyState icon={SearchX} title={`No such ${label} page`} actions={<Button variant="primary" href={base}>Back to {label}</Button>}>The link may be old. Pick a section from the tabs instead.</EmptyState>;
}

/** Loading / error / 403 for a section's main query; renders children once data is there. */
export function Gate({ q, children }: { q: { isPending: boolean; error: unknown; refetch: () => unknown }; children: () => React.ReactNode }) {
  if (q.error) {
    if (q.error instanceof ApiError && q.error.isForbidden) return <EmptyState icon={TriangleAlert} title="Admins only">{q.error.message || "Ask a workspace owner or admin for access."}</EmptyState>;
    return <SectionError reset={() => q.refetch()} />;
  }
  if (q.isPending) return <SectionLoading />;
  return <>{children()}</>;
}

/** Message for a failed mutation: the server's text when it sent one. */
export const errText = (e: unknown, fallback = "That didn't work. Try again.") => (e instanceof ApiError && e.message ? e.message : fallback);
