"use client";
import { Label } from "@/components/app/atoms/Misc";
import { Skeleton } from "@/components/app/atoms/Misc";
import { Button } from "@/components/app/atoms/Button";
import { EmptyState } from "@/components/app/molecules/Cards";
import { AlertCircle } from "lucide-react";
import { ApiError } from "@/lib/api/client";
import { standardName, useLeasesSetup } from "@/lib/hooks/leases";

export { Cell, linkCls } from "../ecl/parts";

/** Journal account keys from the engine, in words. */
const ACCOUNTS: Record<string, string> = {
  rou_cost: "Right-of-use asset", rou_accdep: "Accumulated depreciation (right-of-use)", lease_liability: "Lease liability", interest_expense: "Interest expense",
  depreciation_expense: "Depreciation expense", cash_payable: "Cash / accounts payable", restoration_provision: "Restoration provision", idc_clearing: "One-off lease costs",
  incentive_receivable: "Lease incentive received", modification_gain_loss: "Gain / loss on lease change", lease_expense: "Lease expense",
  slb_asset: "Asset sold (carrying amount)", slb_financing: "Sale and leaseback loan", slb_interest: "Interest on sale and leaseback loan", slb_gain: "Gain / loss on sale and leaseback",
  fx_gain_loss: "Exchange differences", variable_lease_expense: "Variable rent (not in the liability)",
  sublease_receivable: "Net investment in subleases", sublease_accrued: "Sublease rent accrued", sublease_cash: "Cash / receivable: sublease rent",
  sublease_income: "Sublease income", sublease_finance_income: "Finance income on subleases", sublease_gain_loss: "Gain / loss on finance subleases",
  impairment_loss: "Impairment of leased assets",
  slb_deferred_gain: "Deferred gain on sale and leaseback", slb_deferred_loss: "Deferred loss on sale and leaseback",
};
export const accountLabel = (k: string) => ACCOUNTS[k] ?? k;
/** Every account the engine can post to, in the order above: the GL mapping offers them all, not only the ones mapped so far. */
export const ACCOUNT_KEYS = Object.keys(ACCOUNTS);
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

export function LeasesHeader({ title, sub, actions }: { title: React.ReactNode; sub?: React.ReactNode; actions?: React.ReactNode }) {
  const eyebrow = standardName(useLeasesSetup().data);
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

/** Mono label above a section, blue square lead (the references' "■ TITLE"). */
export function SectionTitle({ children, right, id }: { children: React.ReactNode; right?: React.ReactNode; id?: string }) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
      <h2 id={id} className="flex items-center gap-2 font-mono text-[0.8rem] tracking-[0.06em] text-ink uppercase"><span aria-hidden className="size-2 bg-blue" />{children}</h2>
      {right}
    </div>
  );
}
