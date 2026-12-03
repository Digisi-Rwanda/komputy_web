import Link from "next/link";
import { ArrowRight, ArrowUpRight, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/komputy/workspace/shared/link-button";
import { Meter } from "@/components/komputy/workspace/shared/meter";
import { ServiceIcon, ServiceStateBadge } from "@/components/komputy/workspace/shared/service-meta";
import { service } from "@/lib/services";
import { compact } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Entitlement, Run, ServiceId, ServiceState } from "@/types/domain";

// Per product tint: soft card wash, accent for the illustration and icon chip.
const TINT: Record<ServiceId, { bg: string; ink: string; chip: string }> = {
  ecl: { bg: "bg-[linear-gradient(150deg,#CDEFE7_0%,#EAF8F4_55%,#F8FDFB_100%)] ring-brand-500/25 hover:ring-brand-500/50", ink: "text-brand-600", chip: "bg-white text-brand-800 shadow-sm" },
  leases: { bg: "bg-[linear-gradient(150deg,#D3E2FB_0%,#ECF2FD_55%,#F9FBFF_100%)] ring-blue-500/25 hover:ring-blue-500/50", ink: "text-blue-600", chip: "bg-white text-blue-800 shadow-sm" },
  "credit-score": { bg: "bg-[linear-gradient(150deg,#FBE3BD_0%,#FDF1DD_55%,#FFFBF5_100%)] ring-amber-500/30 hover:ring-amber-500/55", ink: "text-amber-500", chip: "bg-white text-amber-800 shadow-sm" },
  ifrs17: { bg: "bg-[linear-gradient(150deg,#DCDFFE_0%,#EFF0FF_55%,#FAFAFF_100%)] ring-[#5B5BD6]/25 hover:ring-[#5B5BD6]/50", ink: "text-[#5B5BD6]", chip: "bg-white text-[#4343B0] shadow-sm" },
};

const board = (id: ServiceId) => cn("group relative isolate flex min-w-0 flex-col gap-4 overflow-hidden rounded-[24px] p-5 shadow-card ring-1 transition-[box-shadow,transform,--tw-ring-color] duration-200 hover:shadow-card-hover motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none sm:p-6 lg:min-h-[16.5rem]", TINT[id].bg);

/** Quiet decorative graphic in the card corner, one motif per product. */
function Art({ id }: { id: ServiceId }) {
  const shapes = {
    ecl: <><rect x="20" y="70" width="18" height="50" rx="5" /><rect x="46" y="45" width="18" height="75" rx="5" /><rect x="72" y="20" width="18" height="100" rx="5" opacity=".6" /></>,
    leases: <><rect x="18" y="30" width="80" height="90" rx="10" opacity=".5" /><rect x="34" y="48" width="16" height="16" rx="3" /><rect x="66" y="48" width="16" height="16" rx="3" /><rect x="34" y="78" width="16" height="16" rx="3" /><rect x="66" y="78" width="16" height="42" rx="3" /></>,
    "credit-score": <><path d="M14 104 A46 46 0 0 1 106 104" fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round" opacity=".4" /><path d="M14 104 A46 46 0 0 1 84 64" fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round" /><circle cx="60" cy="104" r="8" /></>,
    ifrs17: <><path d="M60 10 L104 28 V64 C104 92 84 110 60 118 C36 110 16 92 16 64 V28 Z" opacity=".45" /><path d="M42 64 L56 78 L82 50" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" /></>,
  }[id];
  return (
    <svg aria-hidden viewBox="0 0 120 124" fill="currentColor" className={cn("pointer-events-none absolute -bottom-2 -right-2 -z-10 size-24 opacity-[0.22] transition-transform duration-300 motion-safe:group-hover:scale-105 motion-reduce:transition-none sm:size-32", TINT[id].ink)}>
      {shapes}
    </svg>
  );
}

function Head({ id, e, eyebrow }: { id: ServiceId; e: { state: ServiceState }; eyebrow: string }) {
  const s = service(id);
  return (
    <header className="flex items-start gap-3">
      <ServiceIcon id={id} className={cn("size-11", TINT[id].chip)} />
      <div className="min-w-0 flex-1">
        <p className="text-content-subtle text-xs font-medium">{eyebrow}</p>
        <h3 className="text-content-emphasis font-display text-xl font-semibold tracking-[-0.02em] sm:text-2xl">{s.standard}</h3>
        <p className="text-content-default text-sm">{s.name}</p>
      </div>
      <ServiceStateBadge state={e.state} />
    </header>
  );
}

/** Covers the card so a click anywhere opens the product; real buttons sit above it (relative z-10). */
const CardLink = ({ href, label }: { href: string; label: string }) => (
  <Link href={href} aria-label={label} className="absolute inset-0 z-0 rounded-[24px] outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2">
    <ArrowRight aria-hidden className="text-content-subtle absolute right-5 top-14 size-5 -translate-x-1 opacity-0 transition-[opacity,transform] duration-200 group-hover:translate-x-0 group-hover:opacity-100 motion-reduce:transition-none sm:right-6" />
  </Link>
);

const QuotaMeter = ({ e }: { e: Entitlement }) => (e.quota ? <Meter label={`${e.state === "trial" ? "Trial " : ""}${e.quota.unit}`} used={e.quota.used} limit={e.quota.limit} /> : null);

/** ECL board card: latest run total, delta, stage mix, quota. */
export function EclCard({ e, run, sample }: { e: Entitlement; run?: Run; sample?: boolean }) {
  return (
    <article className={board("ecl")}>
      {/* no corner art here: the metrics already fill this card */}
      <CardLink href="/ecl" label="Open Expected Credit Loss" />
      <Head id="ecl" e={e} eyebrow="Your product" />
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
      <div className="relative z-10 mt-auto flex flex-wrap items-center gap-2 pt-1">
        <LinkButton href="/ecl" text="Open" />
        <LinkButton href="/ecl/runs/new" text="New run" variant="secondary" />
      </div>
    </article>
  );
}

/** Leases board card: liability, ROU, close progress, quota. */
export function LeasesCard({ e, summary }: { e: Entitlement; summary?: { liability: number; rou: number; close: { label: string; step: number; of: number } } }) {
  return (
    <article className={board("leases")}>
      <Art id="leases" />
      <CardLink href="/leases" label="Open Lease Accounting" />
      <Head id="leases" e={e} eyebrow="Your product" />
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
      <div className="relative z-10 mt-auto flex flex-wrap items-center gap-2 pt-1">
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
    <article className={board(id)}>
      <Art id={id} />
      <CardLink href={`/locked/${id}`} label={`${s.name}: ${soon ? "request interest" : "request access"}`} />
      <Head id={id} e={{ state: soon ? "coming-soon" : noRole ? "locked" : state }} eyebrow="More from Komputy" />
      <p className="text-content-default max-w-md text-sm">{s.description}</p>
      <div className="relative z-10 mt-auto flex flex-wrap items-center gap-2">
        {noRole ? <span className="text-content-subtle inline-flex items-center gap-1.5 text-sm"><Lock className="size-3.5" aria-hidden />Ask your administrator</span>
          : <LinkButton href={`/locked/${id}`} text={soon ? "Request interest" : "Request access"} variant={soon ? "secondary" : "primary"} />}
        {!soon && <LinkButton href="/#products" text="Learn more" variant="outline" icon={<ArrowUpRight className="transition-transform group-hover/learn:rotate-45 motion-reduce:transition-none" />} className="group/learn" />}
      </div>
    </article>
  );
}
