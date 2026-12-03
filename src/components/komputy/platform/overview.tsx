"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { StatCard } from "@/components/blocks/dashboard/stat-card";
import { ProgressBar } from "@/components/ui/progress-bar";
import { PageShell } from "@/components/komputy/shared/page-shell";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import { EntitlementSheet } from "@/components/komputy/platform/entitlement-sheet";
import { Empty, Failed, Loading, Panel, day } from "@/components/komputy/platform/shared";
import { HealthDot } from "@/components/komputy/platform/ops";
import { useHealth, useOverview } from "@/lib/platform/console";

/** PA1: counts and metadata only. */
export function PlatformOverview() {
  const o = useOverview();
  const h = useHealth();
  const shell = (children: ReactNode) => (
    <PageShell
      title="Platform overview"
      breadcrumbs={[{ name: "Platform" }, { name: "Overview" }]}
      actions={<ToneBadge tone="positive">Live</ToneBadge>}
    >
      {children}
    </PageShell>
  );
  if (o.isPending) return shell(<Loading />);
  if (o.error) return shell(<Failed error={o.error} />);
  const { stats, adoption, waitlist, byState, trials } = o.data;
  const health = h.data?.rows ?? [];
  const now = new Date();
  const spark = byState.map((r, i) => ({
    date: new Date(now.getFullYear(), now.getMonth() - byState.length + 1 + i, 1),
    value: r.trial + r.active + r.suspended + r.expired,
  }));
  const max = Math.max(1, ...adoption.map((a) => a[1]));
  return shell(
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map(([l, v, m, d], i) => (
          <StatCard
            key={l}
            label={
              <span className="flex items-center gap-2">
                {d && (
                  <span
                    className={`size-2 rounded-full ${d === "bg-warning" ? "bg-content-warning" : "bg-content-info"}`}
                  />
                )}
                {l}
              </span>
            }
            value={<>{v}{m && <span className="ml-2 text-xs font-normal text-content-subtle">{m}</span>}</>}
            sparkline={i === 0 ? spark : undefined}
            sparklineClassName="text-brand-500"
          />
        ))}
      </div>
      <Panel title="Service adoption">
        {adoption.map(([n, c, s]) => (
          <div key={n} className="flex flex-col gap-1.5">
            <span className="flex justify-between text-sm">
              <span className="font-medium text-content-emphasis">{n}</span>
              <span className="tabular-nums text-content-default">
                {c} workspaces
              </span>
            </span>
            <ProgressBar
              value={c}
              max={max}
              className="h-2 [&>div]:bg-brand-500"
            />
            <span className="text-xs text-content-subtle">{s}</span>
          </div>
        ))}
        <p className="border-t border-border-subtle pt-3 text-xs text-content-subtle">
          Waitlist:{" "}
          {waitlist.length
            ? waitlist.map(([n, c]) => `${n} ${c}`).join(" · ")
            : "no sign ups yet"}
        </p>
      </Panel>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="flex flex-col gap-3">
          <h2 className="text-base font-display font-medium tracking-[-0.01em] text-content-emphasis">
            Trials ending soon
          </h2>
          {trials.length === 0 ? (
            <Empty>No trials end in the next 7 days.</Empty>
          ) : (
            <ul className="divide-y divide-border-subtle rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5">
              {trials.map((w) => {
                const svc = w.services.find((s) => s[1] === "trial")?.[0];
                const u = w.usage.find(
                  (x) => x[0] === (svc === "ECL" ? "runs" : "leases"),
                );
                const key = svc === "ECL" ? "ecl" : "leases";
                return (
                  <li
                    key={w.id}
                    className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm"
                  >
                    <span className="min-w-0 flex-1">
                      <Link
                        href={`/platform/workspaces/${w.id}/summary`}
                        className="font-medium text-content-emphasis hover:underline"
                      >
                        {w.name}
                      </Link>
                      <span className="block text-xs text-content-subtle">
                        {svc} · ends {day(w.trialEnds!)}
                        {u && ` · limit ${u[2]} ${u[0]}`}
                      </span>
                    </span>
                    <span className="flex gap-2">
                      <EntitlementSheet
                        kind="extend"
                        ws={w.name}
                        wsId={w.id}
                        service={key}
                        label="Extend"
                      />
                      <EntitlementSheet
                        kind="activate"
                        ws={w.name}
                        wsId={w.id}
                        service={key}
                        label="Activate"
                        variant="primary"
                      />
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
        <Panel
          title="System health"
          action={
            <Link
              href="/platform/health"
              className="text-xs font-medium text-brand-600 hover:underline"
            >
              Details
            </Link>
          }
          className="h-fit gap-2"
        >
          {health.slice(0, 4).map(([n, v, t]) => (
            <p
              key={n}
              className="flex items-center justify-between gap-3 text-sm"
            >
              <span className="text-content-default">{n}</span>
              <span className="flex items-center gap-2 text-content-emphasis">
                <HealthDot ok={t === "positive"} />
                {v}
              </span>
            </p>
          ))}
        </Panel>
      </div>
    </>,
  );
}
