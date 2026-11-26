"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Banner } from "@/components/blocks/dashboard/banner";
import { daysLeft, quotaLeft } from "@/lib/entitlements";
import { days } from "@/lib/format";
import { service } from "@/lib/services";
import type { Workspace } from "@/types/domain";

type Item = { id: string; variant: "info" | "warning" | "error"; title: string; description?: string; action?: React.ReactNode; dismissible?: boolean };

const online = (cb: () => void) => {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => { window.removeEventListener("online", cb); window.removeEventListener("offline", cb); };
};
const link = "text-sm font-medium underline-offset-4 hover:underline";

/** Notices under the top of the page: offline, suspended, support session, trials, MFA. Max 2 visible + "+N more". */
export function BannerStack({ workspace, mfa, suspendedReason, support }: {
  workspace: Workspace; mfa: boolean; suspendedReason?: string; support?: { by: string; until: string; approvedBy: string };
}) {
  const isOnline = useSyncExternalStore(online, () => navigator.onLine, () => true);
  const [expanded, setExpanded] = useState(false);
  const [dismissed, setDismissed] = useState<string[]>([]);

  const items: Item[] = [];
  if (!isOnline) items.push({ id: "offline", variant: "warning", title: "We can't reach Komputy.", description: "Showing the last loaded data.", action: <button type="button" onClick={() => location.reload()} className={link}>Retry</button> });
  if (suspendedReason) items.push({ id: "suspended", variant: "error", title: "This workspace is suspended.", description: `${suspendedReason}. Everything is view only.`, action: <Link href="/contact" className={link}>Contact us</Link> });
  if (support) items.push({ id: "support", variant: "info", title: `Komputy Support (${support.by}) is viewing this workspace`, description: `until ${support.until}, approved by ${support.approvedBy}.`, action: <Link href="/admin/security" className={link}>End session</Link> });
  for (const e of workspace.entitlements) {
    const name = service(e.service).name;
    if (e.state === "trial") items.push({ id: `trial-${e.service}`, variant: "warning", title: `${name} trial`, description: `${e.quota ? `${quotaLeft(e)} of ${e.quota.limit} ${e.quota.unit} left, ` : ""}${days(daysLeft(e) ?? 0)} remaining.`, action: <Link href="/admin/services" className={link}>Request access</Link> });
    if (e.state === "suspended" || e.state === "trial-expired") items.push({ id: `blocked-${e.service}`, variant: "error", title: `${name} is view only.`, description: "You can still export your data.", action: <Link href="/contact" className={link}>Contact sales</Link> });
  }
  if (!mfa) items.push({ id: "mfa", variant: "info", title: "Turn on two step verification.", description: "Your workspace requires it to sign off runs and post journals.", action: <Link href="/account/security" className={link}>Set up</Link>, dismissible: true });

  const visible = items.filter((i) => !dismissed.includes(i.id));
  if (!visible.length) return null;
  const shown = expanded ? visible : visible.slice(0, 2);
  return (
    <div role="region" aria-label="Notices" className="mx-auto flex w-full max-w-screen-xl flex-col gap-2 px-4 pt-4 sm:px-6 lg:px-8">
      {shown.map((b) => (
        <Banner key={b.id} variant={b.variant} title={b.title} description={b.description} action={b.action}
          onDismiss={b.dismissible ? () => setDismissed((d) => [...d, b.id]) : undefined} />
      ))}
      {visible.length > 2 && (
        <button type="button" onClick={() => setExpanded((v) => !v)} className="bg-bg-muted text-content-subtle hover:text-content-emphasis w-fit rounded-full px-3 py-1 text-xs">
          {expanded ? "Show less" : `+${visible.length - 2} more`}
        </button>
      )}
    </div>
  );
}
