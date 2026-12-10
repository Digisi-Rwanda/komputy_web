"use client";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { Label } from "@/components/app/atoms/Misc";
import { Skeleton } from "@/components/app/atoms/Misc";
import { Button } from "@/components/app/atoms/Button";
import { EmptyState } from "@/components/app/molecules/Cards";
import { AlertCircle } from "lucide-react";
import { ApiError } from "@/lib/api/client";

export { Cell, linkCls } from "../ecl/parts";

/** Journal account keys from the engine, in words. */
const ACCOUNTS: Record<string, string> = {
  rou_cost: "Right-of-use asset", rou_accdep: "Accumulated depreciation (right-of-use)", lease_liability: "Lease liability", interest_expense: "Interest expense",
  depreciation_expense: "Depreciation expense", cash_payable: "Cash / accounts payable", restoration_provision: "Restoration provision", idc_clearing: "One-off lease costs",
  incentive_receivable: "Lease incentive received", modification_gain_loss: "Gain / loss on lease change", lease_expense: "Lease expense",
};
export const accountLabel = (k: string) => ACCOUNTS[k] ?? k;
export const fmt = (n: number | null | undefined, d = 2) => (n == null ? "-" : n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }));
/** Routes take the server id; the code is display-only. */
export const leaseHref = (id: string) => `/leases/${id}`;
export const when = (iso: string | null | undefined) => (iso ? new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Kigali" }) : "-");

/** Loading skeleton / error / 403 states shared by every lease screen. */
export function Loading() {
  return <div className="mx-auto grid max-w-[1400px] gap-3" aria-busy="true"><Skeleton className="h-10 w-72" /><Skeleton className="h-28" /><Skeleton className="h-64" /></div>;
}
export function Failed({ error, retry }: { error: unknown; retry?: () => void }) {
  const e = error instanceof ApiError ? error : null;
  return (
    <EmptyState icon={AlertCircle} title={e?.isForbidden ? "You don’t have access to this" : e?.isNotFound ? "Not found" : "Couldn’t load this"} className="mx-auto mt-8 max-w-xl"
      actions={retry && !e?.isForbidden && !e?.isNotFound ? <Button onClick={retry}>Try again</Button> : <Button href="/leases">Back to leases</Button>}>
      {e?.message ?? "Check your connection and try again."}
    </EmptyState>
  );
}
export const TH = "px-3 py-2 text-left font-mono text-[0.66rem] font-normal tracking-[0.06em] whitespace-nowrap text-body uppercase";
export const TD = "border-t border-line px-3 py-2.5 whitespace-nowrap";
export const NUM = "text-right font-mono tabular-nums";

export function LeasesHeader({ title, sub, actions, eyebrow = "IFRS 16" }: { title: React.ReactNode; sub?: React.ReactNode; actions?: React.ReactNode; eyebrow?: string }) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <Label className="flex items-center gap-2"><span aria-hidden className="size-2 bg-blue" />{eyebrow}</Label>
        <h1 className="mt-1.5 font-display text-[30px] leading-tight tracking-[-0.03em] text-ink">{title}</h1>
        {sub && <p className="mt-1 font-ui text-sm text-body">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </header>
  );
}

const TABS = [["Overview", "/leases"], ["Register", "/leases/register"], ["Close", "/leases/close"], ["Journals", "/leases/journals"]] as const;
export function LeasesTabs({ active }: { active: (typeof TABS)[number][1] }) {
  return (
    <nav aria-label="Lease sections" className="mt-5 flex gap-2 overflow-x-auto border-b border-line">
      {TABS.map(([l, href]) => (
        <Link key={href} href={href} aria-current={href === active ? "page" : undefined}
          className={cn("-mb-px grid h-10 place-items-center border-b-2 px-4 font-mono text-[0.75rem] tracking-[0.06em] uppercase focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue",
            href === active ? "border-blue text-ink" : "border-transparent text-body hover:text-ink")}>
          {l}
        </Link>
      ))}
    </nav>
  );
}

/** Mono label above a section, blue square lead (the references' "■ TITLE"). */
export function SectionTitle({ children, right, id }: { children: React.ReactNode; right?: React.ReactNode; id?: string }) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
      <h2 id={id} className="flex items-center gap-2 font-mono text-[0.8rem] tracking-[0.06em] text-ink uppercase"><span aria-hidden className="size-2 bg-blue" />{children}</h2>
      {right}
    </div>
  );
}
