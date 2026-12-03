import Link from "next/link";
import { daysLeft } from "@/lib/entitlements";
import { days } from "@/lib/format";
import { service } from "@/lib/services";
import type { Workspace } from "@/types/domain";

/** Sidebar footer card: first trial service with a quota (dub "Usage" card). */
export function UsageMeter({ workspace }: { workspace: Workspace }) {
  const e = workspace.entitlements.find((x) => x.state === "trial" && x.quota);
  if (!e?.quota) return null;
  const { used, limit, unit } = e.quota;
  const pct = Math.min(100, (used / limit) * 100);
  return (
    <Link href="/admin/services" className="bg-bg-default hover:bg-bg-subtle mb-2 flex flex-col gap-2 rounded-2xl p-3 text-xs ring-1 ring-inset ring-white/[0.06] transition-colors">
      <span className="flex justify-between gap-2">
        <span className="text-content-emphasis font-medium">{service(e.service).name} trial</span>
        <span className="text-content-subtle tabular-nums">{used} / {limit}</span>
      </span>
      <span role="progressbar" aria-label={`${unit} used`} aria-valuenow={used} aria-valuemin={0} aria-valuemax={limit} className="bg-bg-emphasis h-1.5 overflow-hidden rounded-full">
        <span className="bg-brand-400 block h-full rounded-full" style={{ width: `${pct}%` }} />
      </span>
      <span className="text-content-subtle">{days(daysLeft(e) ?? 0)} left. Request full access</span>
    </Link>
  );
}
