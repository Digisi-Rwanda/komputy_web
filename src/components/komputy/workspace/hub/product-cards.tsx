import { ArrowUpRight, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/komputy/workspace/shared/link-button";
import { Meter } from "@/components/komputy/workspace/shared/meter";
import { ServiceIcon, ServiceStateBadge } from "@/components/komputy/workspace/shared/service-meta";
import { service } from "@/lib/services";
import { compact } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Entitlement, Run, ServiceId, ServiceState } from "@/types/domain";

const board = "group relative flex min-w-0 flex-col gap-4 overflow-hidden rounded-[20px] bg-bg-default p-5 shadow-card ring-1 ring-navy-900/5 transition-shadow hover:shadow-card-hover motion-reduce:transition-none";

function Head({ id, e }: { id: ServiceId; e: { state: ServiceState } }) {
  const s = service(id);
  return (
    <header className="flex items-center gap-3">
      <ServiceIcon id={id} />
      <div className="min-w-0 flex-1">
        <h3 className="text-content-emphasis font-display text-sm font-medium tracking-[-0.01em]">{s.standard}</h3>
        <p className="text-content-subtle truncate text-sm">{s.name}</p>
      </div>
      <ServiceStateBadge state={e.state} />
    </header>
  );
}

const QuotaMeter = ({ e }: { e: Entitlement }) => (e.quota ? <Meter label={`${e.state === "trial" ? "Trial " : ""}${e.quota.unit}`} used={e.quota.used} limit={e.quota.limit} /> : null);

/** ECL board card: latest run total, delta, stage mix, quota. */
export function EclCard({ e, run, sample }: { e: Entitlement; run?: Run; sample?: boolean }) {
  return (
    <article className={board}>
      <span aria-hidden className="bg-brand-600 absolute inset-x-0 top-0 h-0.5 opacity-0 transition-opacity group-hover:opacity-100 motion-reduce:transition-none" />
      <Head id="ecl" e={e} />
      {run ? (
        <div className="flex flex-col gap-3">
          <p className="text-content-subtle flex flex-wrap items-center gap-2 text-xs">
            {run.status === "signed-off" ? "Latest signed off run" : "Latest run (awaiting sign off)"} · <span className="text-content-default">{run.name}</span>
            {sample && <Badge variant="violetGradient">Sample</Badge>}
          </p>
          <p className="flex flex-wrap items-baseline gap-2">
            <span className="text-content-emphasis font-display text-2xl font-semibold tabular-nums tracking-tight">USD {compact(run.totalEcl)}</span>
            <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium tabular-nums", run.deltaVsPrior > 0 ? "bg-bg-warning text-content-warning" : "bg-bg-success text-content-success")}>{run.deltaVsPrior > 0 ? "+" : ""}{(run.deltaVsPrior * 100).toFixed(1)}% vs Aug</span>
          </p>
          <div role="img" aria-label={run.stages.map((s) => `Stage ${s.stage} ${(s.share * 100).toFixed(0)}%`).join(", ")} className="flex h-1.5 gap-0.5 overflow-hidden rounded-full">
            {run.stages.map((s) => <span key={s.stage} className={["bg-brand-300", "bg-brand-500", "bg-brand-800"][s.stage - 1]} style={{ width: `${s.share * 100}%` }} />)}
          </div>
          <div className="text-content-subtle flex gap-4 text-xs">{run.stages.map((s) => <span key={s.stage}>Stage {s.stage} · {(s.share * 100).toFixed(0)}%</span>)}</div>
        </div>
      ) : <p className="text-content-subtle py-6 text-sm">No runs yet.</p>}
      <QuotaMeter e={e} />
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
        <LinkButton href="/ecl" text="Open" />
        <LinkButton href="/ecl/runs/new" text="New run" variant="secondary" />
      </div>
    </article>
  );
}

/** Leases board card: liability, ROU, close progress, quota. */
export function LeasesCard({ e, summary }: { e: Entitlement; summary?: { liability: number; rou: number; close: { label: string; step: number; of: number } } }) {
  return (
    <article className={board}>
      <span aria-hidden className="bg-brand-600 absolute inset-x-0 top-0 h-0.5 opacity-0 transition-opacity group-hover:opacity-100 motion-reduce:transition-none" />
      <Head id="leases" e={e} />
      {summary ? (
        <div className="flex flex-col gap-3">
          <dl className="grid grid-cols-2 gap-4">
            <div><dt className="text-content-subtle text-xs">Total lease liability</dt><dd className="text-content-emphasis font-display text-xl font-semibold tabular-nums">USD {compact(summary.liability)}</dd></div>
            <div><dt className="text-content-subtle text-xs">ROU assets</dt><dd className="text-content-emphasis font-display text-xl font-semibold tabular-nums">USD {compact(summary.rou)}</dd></div>
          </dl>
          <Badge variant="gray">{summary.close.label} · step {summary.close.step} of {summary.close.of}</Badge>
        </div>
      ) : <p className="text-content-subtle py-6 text-sm">No leases yet.</p>}
      <QuotaMeter e={e} />
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
        <LinkButton href="/leases" text="Open" />
        <LinkButton href="/leases/close" text="Continue close" variant="secondary" />
      </div>
    </article>
  );
}

/** Product the institution doesn't use yet (or the person has no role in). Coming soon cards stay quiet. */
export function MoreCard({ id, state, noRole }: { id: ServiceId; state: ServiceState; noRole?: boolean }) {
  const s = service(id), soon = !s.live;
  return (
    <article className={cn(board, (soon || noRole) && "bg-bg-muted")}>
      <Head id={id} e={{ state: soon ? "coming-soon" : noRole ? "locked" : state }} />
      <p className="text-content-default text-sm">{s.description}</p>
      <div className="mt-auto flex flex-wrap items-center gap-2">
        {noRole ? <span className="text-content-subtle inline-flex items-center gap-1.5 text-sm"><Lock className="size-3.5" aria-hidden />Ask your administrator</span>
          : <LinkButton href={`/locked/${id}`} text={soon ? "Request interest" : "Request access"} variant={soon ? "secondary" : "primary"} />}
        {!soon && <LinkButton href="/#products" text="Learn more" variant="outline" icon={<ArrowUpRight className="transition-transform group-hover/learn:rotate-45 motion-reduce:transition-none" />} className="group/learn" />}
      </div>
    </article>
  );
}
