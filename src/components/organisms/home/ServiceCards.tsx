import Link from "next/link";
import { Button } from "@/components/atoms/Button";
import { Badge } from "@/components/atoms/Badge";
import { Icon } from "@/components/atoms/Icon";
import { ServiceStatePill } from "@/components/atoms/StatusPill";
import { Delta } from "@/components/atoms/Numbers";
import { ProgressBar } from "@/components/molecules/Progress";
import { compact } from "@/lib/format";
import type { Entitlement, Run } from "@/types/domain";

const card = "flex min-w-0 flex-col gap-4 rounded-panel border border-line bg-gradient-to-b from-raised to-canvas p-6 shadow-panel";
// Product card header (Platform Blueprint): teal icon, standard as title, product name below, status pill.
const Head = ({ id, icon, standard, name, e }: { id: string; icon: "ecl" | "leases"; standard: string; name: string; e: Entitlement }) => (
  <header className="flex items-center gap-3"><span className="inline-flex size-10 items-center justify-center rounded-card bg-surface text-accent"><Icon name={icon} /></span><div className="flex-1"><h2 id={id} className="text-h4 text-fg">{standard}</h2><p className="text-small text-fg-muted">{name}</p></div><ServiceStatePill state={e.state} /></header>
);
const Meter = ({ e }: { e: Entitlement }) => e.quota ? (
  <div className="flex flex-col gap-1.5 text-micro text-fg-muted"><span className="flex justify-between"><span>{e.state === "trial" ? "Trial " : ""}{e.quota.unit}</span><span className="font-mono tabular-nums text-fg-body">{e.quota.used} / {e.quota.limit}</span></span><ProgressBar value={e.quota.used} max={e.quota.limit} label={e.quota.unit} /></div>
) : null;

/** HM1/HM2 ECL card: latest signed-off total, delta, stage bar, quota, New run. */
export function EclCard({ e, run, sample }: { e: Entitlement; run?: Run; sample?: boolean }) {
  return (
    <section aria-labelledby="ecl-card" className={card}>
      <Head id="ecl-card" icon="ecl" standard="IFRS 9" name="Expected Credit Loss" e={e} />
      {run ? (
        <>
          <p className="text-small text-fg-muted">{run.status === "signed-off" ? "Latest signed off run" : "Latest run (awaiting sign off)"} · <span>{run.name}</span>{sample && <Badge mono tone="info" className="ml-2">Sample</Badge>}</p>
          <p className="flex flex-wrap items-baseline gap-3"><span className="text-h2 tracking-[-0.03em] text-fg tabular-nums">USD {compact(run.totalEcl)}</span><Delta value={run.deltaVsPrior} suffix=" vs Aug" /></p>
          <div role="img" aria-label={run.stages.map((s) => `Stage ${s.stage} ${(s.share * 100).toFixed(0)}%`).join(", ")} className="flex h-2 overflow-hidden rounded-full">
            {run.stages.map((s) => <span key={s.stage} className={`bg-stage-${s.stage}`} style={{ width: `${s.share * 100}%` }} />)}
          </div>
        </>
      ) : <p className="py-6 text-small text-fg-muted">No runs yet.</p>}
      <Meter e={e} />
      <div className="mt-auto flex flex-wrap items-center gap-3"><Button asChild><Link href="/ecl">Open</Link></Button><Button asChild variant="secondary"><Link href="/ecl/runs/new">New run</Link></Button></div>
    </section>
  );
}

/** HM1 Leases card: liability, ROU, close progress, quota, Continue close. */
export function LeasesCard({ e, summary }: { e: Entitlement; summary?: { liability: number; rou: number; close: { label: string; step: number; of: number } } }) {
  return (
    <section aria-labelledby="leases-card" className={card}>
      <Head id="leases-card" icon="leases" standard="IFRS 16" name="Lease Accounting" e={e} />
      {summary ? (
        <>
          <dl className="grid grid-cols-2 gap-4">
            <div><dt className="text-micro text-fg-muted">Total lease liability</dt><dd className="text-h3 text-fg tabular-nums">USD {compact(summary.liability)}</dd></div>
            <div><dt className="text-micro text-fg-muted">ROU assets</dt><dd className="text-h3 text-fg tabular-nums">USD {compact(summary.rou)}</dd></div>
          </dl>
          <Badge className="w-fit">{summary.close.label} · step {summary.close.step} of {summary.close.of}</Badge>
        </>
      ) : <p className="py-6 text-small text-fg-muted">No leases yet.</p>}
      <Meter e={e} />
      <div className="mt-auto flex flex-wrap items-center gap-3"><Button asChild><Link href="/leases">Open</Link></Button><Button asChild variant="secondary"><Link href="/leases/close">Continue close</Link></Button></div>
    </section>
  );
}

