"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  FileText,
  Gauge,
  PieChart,
  Scale,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { useSession } from "@/lib/auth/session";
import { useAttention, useClosePeriod, useEclLatest, useEclQuota, useEclTrend } from "@/lib/hooks/shell";
import { useRecentActivity } from "@/lib/hooks/activity";
const fmtMoney = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
import { Button } from "@/components/app/atoms/Button";
import { KpiCard } from "@/components/app/molecules/Cards";
import { Segmented } from "@/components/app/molecules/Controls";
import { ProgressBar, Skeleton } from "@/components/app/atoms/Misc";
import { LineChart } from "@/components/app/charts";
import { Cell, Grid } from "../hub/Cell";

const RANGE = { "6M": 6, "12M": 12, "24M": 24 } as const;

const H2 = ({ id, children }: { id: string; children: React.ReactNode }) => (
  <h2
    id={id}
    className="flex items-center gap-2.5 font-ui text-lg font-medium text-ink"
  >
    <span aria-hidden className="size-2.5 bg-blue" />
    {children}
  </h2>
);
const MORE =
  "inline-flex items-center gap-1.5 font-mono text-[0.75rem] tracking-[0.05em] text-blue uppercase hover:underline focus-visible:outline-2 focus-visible:outline-blue";

export function Home() {
  const session = useSession();
  const [range, setRange] = useState<keyof typeof RANGE>("12M");
  const latest = useEclLatest().data ?? null;
  const quota = useEclQuota().data;
  const trendQ = useEclTrend(RANGE[range]);
  const pendingQ = useAttention();
  const activityQ = useRecentActivity(5);
  const period = useClosePeriod().data ?? null;
  const cur = session.workspace.currency || "USD";
  const data = (trendQ.data ?? []).map((t) => ({ label: t.month, value: t.total / 1e6 }));
  const kpis = [
    { icon: FileText, label: "Total ECL", caption: latest ? `${latest.ref} · ${latest.name}` : "No computed run yet", value: latest ? `${cur} ${fmtMoney(latest.total)}` : "-", foot: latest?.deltaPct != null ? `${latest.deltaPct >= 0 ? "Up" : "Down"} ${Math.abs(latest.deltaPct).toFixed(1)}% vs prior run` : "" },
    { icon: PieChart, label: "Coverage ratio", caption: "ECL / exposure, latest run", value: latest?.coverage != null ? `${latest.coverage.toFixed(2)}%` : "-", foot: "" },
    { icon: Scale, label: "Stage 3 share", caption: "Credit impaired, latest run", value: latest ? `${latest.share[3].toFixed(1)}%` : "-", foot: "" },
    { icon: Gauge, label: "Runs this month", caption: quota?.unit ?? "ECL quota", value: quota ? (quota.limit ? `${quota.used} / ${quota.limit}` : String(quota.used)) : "-", foot: "" },
  ];
  const dateLine = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Kigali" }).replace(",", "");

  return (
    <div className="grid gap-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[2rem] leading-tight tracking-[-0.03em] text-ink">
            Overview for today
          </h1>
          <p className="mt-1 flex items-center gap-2 font-ui text-[0.95rem] text-body">
            {dateLine} · {session.workspace.name}
            <Sparkles
              aria-hidden
              strokeWidth={1.5}
              className="size-4 text-blue"
            />
          </p>
        </div>
      </header>

      <Grid className="sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <Cell key={k.label} as="div" className="p-0 lg:p-0">
            <KpiCard
              className="h-full border-0"
              icon={k.icon}
              label={k.label}
              caption={<span className="block truncate">{k.caption}</span>}
              value={k.value.startsWith(`${cur} `) ? <span className="whitespace-nowrap"><span className="mr-1 text-[0.6em] text-subtle">{cur}</span>{k.value.slice(cur.length + 1)}</span> : k.value}
              footer={k.foot ? <span className="inline-flex items-center gap-1.5 text-[0.8rem] text-body">{k.foot}</span> : undefined}
            />
          </Cell>
        ))}
      </Grid>

      <Grid className="xl:grid-cols-[1.75fr_1fr]">
        <Cell aria-labelledby="h-trend">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <H2 id="h-trend">ECL trend</H2>
              <p className="mt-0.5 pl-5 font-ui text-sm text-body">
                Total ECL at each computed run · last {RANGE[range]} months ·
                {cur} M
              </p>
            </div>
            <Segmented
              size="sm"
              label="Range"
              value={range}
              onChange={setRange}
              items={(Object.keys(RANGE) as (keyof typeof RANGE)[]).map(
                (v) => ({ value: v, label: v }),
              )}
            />
          </div>
          <div className="mt-4">
            {trendQ.isPending ? (
              <Skeleton className="h-[260px]" />
            ) : data.length < 2 ? (
              <p className="grid h-[260px] place-items-center font-ui text-sm text-body">
                The trend appears after two computed runs.
              </p>
            ) : (
              <LineChart
                title={`ECL trend, ${cur} M`}
                data={data}
                height={260}
                format={(v) => v.toFixed(1)}
                tooltip={(p) => (
                  <>
                    <div className="font-mono text-[11px] uppercase">{p.label}</div>
                    <div className="font-mono text-[11px]">{cur} {p.value.toFixed(2)}M</div>
                  </>
                )}
              />
            )}
          </div>
        </Cell>

        <Cell aria-labelledby="h-pending" className="flex flex-col">
          <H2 id="h-pending">Pending your action</H2>
          <p className="pl-5 font-ui text-sm text-body">Across products</p>
          {pendingQ.isPending && <Skeleton className="mt-3 h-40" />}
          {pendingQ.isSuccess && !pendingQ.data.length && (
            <p className="mt-3 font-ui text-sm text-body">Nothing is waiting on you.</p>
          )}
          <ul className="mt-3 border-t border-line empty:border-t-0">
            {(pendingQ.data ?? []).slice(0, 6).map((p) => (
              <li
                key={p.id}
                className="flex items-center gap-3 border-b border-line py-2.5 font-ui"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">
                    {p.title}
                  </p>
                  <p className="truncate text-xs text-subtle">{p.sub}</p>
                </div>
                <Button size="sm" href={p.href}>{p.action}</Button>
              </li>
            ))}
          </ul>
          <Link
            href="/notifications"
            className={cn(MORE, "mt-auto self-start pt-4")}
          >
            View all <ArrowRight aria-hidden className="size-3.5" />
          </Link>
        </Cell>
      </Grid>

      <Grid className="lg:grid-cols-2">
        <Cell aria-labelledby="h-act" className="flex flex-col">
          <H2 id="h-act">Recent activity</H2>
          {activityQ.isPending && <Skeleton className="mt-3 h-28" />}
          {activityQ.isSuccess && !activityQ.data.length && (
            <p className="mt-3 font-ui text-sm text-body">No activity yet.</p>
          )}
          <ol className="mt-3 grid gap-2.5 font-mono text-[0.8rem] text-ink">
            {(activityQ.data ?? []).map((a) => (
              <li key={a.id} className="flex min-w-0 gap-3">
                <span aria-hidden className="mt-1.5 size-2 shrink-0 bg-blue" />
                <span className="shrink-0 text-body tabular-nums">{a.ts}</span>
                <span className="min-w-0 truncate">{a.actor} · {a.action} · {a.object}</span>
              </li>
            ))}
          </ol>
          <Link
            href="/activity"
            className={cn(MORE, "mt-auto self-start pt-5")}
          >
            Open activity <ArrowRight aria-hidden className="size-3.5" />
          </Link>
        </Cell>

        {period && (
          <Cell aria-labelledby="h-close" className="flex flex-col">
            <H2 id="h-close">
              Close progress ·{" "}
              {new Date(`${period.key}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" })} (Leases)
            </H2>
            <div className="mt-3 flex items-center gap-4">
              <ProgressBar
                value={period.status === "closing" ? 50 : period.closeStarted ? 25 : 0}
                label="Close progress"
                className="h-1.5"
              />
              <span className="shrink-0 font-mono text-[0.8rem] text-ink uppercase">
                {period.status.replaceAll("_", " ")}
                {period.batchCode && ` · ${period.batchCode}`}
              </span>
            </div>
            <Button
              variant="primary"
              href="/leases/close"
              className="mt-4 self-end"
            >
              {period.closeStarted ? "Continue close" : "Start close"} <ArrowRight aria-hidden className="size-3.5" />
            </Button>
          </Cell>
        )}
      </Grid>
    </div>
  );
}
