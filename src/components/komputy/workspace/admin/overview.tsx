"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { Briefcase, Lock, Mail, User } from "lucide-react";
import { StatCard } from "@/components/blocks/dashboard/stat-card";
import { ActivityFeed } from "@/components/blocks/dashboard/activity-feed";
import { Button } from "@/components/ui/button";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import { LinkButton } from "@/components/komputy/workspace/shared/link-button";
import { Meter } from "@/components/komputy/workspace/shared/meter";
import { Section, card } from "@/components/komputy/workspace/shared/section";
import { ServiceIcon } from "@/components/komputy/workspace/shared/service-meta";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth/session";
import { useAuditFeed } from "@/lib/workspace/activity";
import { useRemindMfa } from "@/lib/workspace/members";
import { useAccessRequests } from "@/lib/workspace/requests";
import { useAttention, useServices } from "@/lib/workspace/workspace";
import { date } from "@/lib/format";

const ICON = { ecl: Lock, leases: Mail, workspace: User } as const;
const Stat = ({ v, meta, warn }: { v: ReactNode; meta: string; warn?: boolean }) => (
  <>{v}<span className={`mt-1 flex items-center gap-1.5 text-xs font-normal tracking-normal ${warn ? "text-content-warning" : "text-content-subtle"}`}>{warn !== undefined && <span aria-hidden className={`size-1.5 rounded-full ${warn ? "bg-content-warning" : "bg-content-success"}`} />}{meta}</span></>
);

/** CA1: state first, then what to act on. */
export function AdminOverview() {
  const { members } = useSession();
  const svc = useServices();
  const att = useAttention();
  const remind = useRemindMfa();
  const services = svc.data?.cards ?? [];
  const attention = att.data ?? [];
  const requests = (useAccessRequests().data ?? []).filter((r) => r.status === "open");
  const active = members.filter((m) => m.status === "active");
  const invites = members.filter((m) => m.status === "invited").length;
  const noMfa = active.filter((m) => !m.mfa).length;
  const mfaPct = Math.round(((active.length - noMfa) / Math.max(1, active.length)) * 100);
  const audit = (useAuditFeed("audit", { limit: 5 }).data?.pages[0]?.items ?? []).slice(0, 5);
  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Members" value={<Stat v={members.length} meta={invites ? `${invites} pending invite${invites > 1 ? "s" : ""}` : "No pending invites"} />} />
        <StatCard label="Services" value={<Stat v={`${services.length} active`} meta={services.map((s) => `${s.id === "ecl" ? "ECL" : "Leases"}${s.state.toLowerCase().startsWith("trial") ? " (trial)" : ""}`).join(" · ")} />} />
        <StatCard label="MFA coverage" value={<Stat v={`${mfaPct} %`} warn={noMfa > 0} meta={noMfa ? `${noMfa} member${noMfa > 1 ? "s" : ""} without MFA` : "Everyone protected"} />} />
        <StatCard label="Requests" value={<Stat v={`${requests.length} open`} meta="From members" />} />
      </div>
      <Section title="Usage this period">
        <ul className={`${card} divide-border-subtle divide-y`}>
          {svc.isPending && <li className="px-5 py-4"><Skeleton className="h-10 rounded-lg" /></li>}
          {svc.isError && <li className="text-content-subtle px-5 py-4 text-sm">{svc.error.message}</li>}
          {services.map((s) => { const [label, used, max] = s.meters[0] ?? ["", 0, 1]; return (
            <li key={s.id} className="grid gap-3 px-5 py-4 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)] md:items-center">
              <span className="flex items-center gap-3"><ServiceIcon id={s.id as "ecl"} className="size-8" /><span className="text-content-emphasis text-sm font-medium">{s.name.replace(/ \(.*\)/, "")}</span><ToneBadge tone={s.tone}>{s.state}</ToneBadge></span>
              <Meter label={label} used={used} limit={max || 1} />
              <span className="text-content-subtle text-xs">{s.dates}{s.state.toLowerCase().startsWith("trial") && <> · <Link href="/admin/services" className="text-content-emphasis underline-offset-2 hover:underline">Request access</Link></>}</span>
            </li>); })}
        </ul>
      </Section>
      <div className="grid gap-8 lg:grid-cols-2">
        <Section title="Needs your attention">
          <ul className={`${card} divide-border-subtle divide-y`}>
            {att.isPending && <li className="px-4 py-3"><Skeleton className="h-8 rounded-lg" /></li>}
            {att.isError && <li className="text-content-subtle px-4 py-3 text-sm">{att.error.message}</li>}
            {att.data?.length === 0 && <li className="text-content-subtle px-4 py-3 text-sm">Nothing needs your attention.</li>}
            {attention.map((a) => { const I = ICON[a.service] ?? Briefcase; return (
              <li key={a.id} className="flex items-center gap-3 px-4 py-3">
                <span className="bg-bg-muted text-content-default inline-flex size-8 shrink-0 items-center justify-center rounded-full"><I className="size-4" aria-hidden /></span>
                <span className="min-w-0 flex-1"><span className="text-content-emphasis block text-sm">{a.title}</span><span className="text-content-subtle block text-xs">{a.meta}</span></span>
                {a.action === "Remind" ? <Button variant="secondary" className="h-8 w-fit" text={a.action} loading={remind.isPending} onClick={() => remind.mutate(members.filter((m) => m.status === "active" && !m.mfa).map((m) => m.id), { onSuccess: () => toast.success("MFA reminder sent"), onError: (e) => toast.error(e.message) })} />
                  : <LinkButton href={a.href} text={a.action} variant="secondary" />}
              </li>); })}
          </ul>
        </Section>
        <Section title="Recent admin activity" action={<Link href="/admin/audit-log" className="text-content-emphasis text-sm underline-offset-2 hover:underline">Audit log</Link>}>
          <div className={`${card} p-4`}>
            <ActivityFeed items={audit.map((e) => ({ id: e.id, actor: { name: e.actor }, action: <>{e.action.toLowerCase()} <span className="text-content-emphasis font-mono text-xs">{e.object}</span></>, time: date(e.at) }))} />
          </div>
        </Section>
      </div>
    </div>
  );
}
