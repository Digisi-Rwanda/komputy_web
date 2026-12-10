"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, Clock, Download, Layers, Mail, Plus, Scale } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/app/atoms/Button";
import { ProgressBar } from "@/components/app/atoms/Misc";
import { Delta } from "@/components/app/atoms/Numbers";
import { KpiCard } from "@/components/app/molecules/Cards";
import { Segmented } from "@/components/app/molecules/Controls";
import { Halftone } from "@/components/app/molecules/Halftone";
import { LineChart, fmtCompact } from "@/components/app/charts";
import { STEP_LABEL } from "@/lib/app/adapters/leases";
import { useLeasesOverview } from "@/lib/hooks/leases";
import { Cell, Failed, LeasesHeader, LeasesTabs, Loading, NUM, TD, TH, fmt, leaseHref, linkCls } from "./parts";

const WIN = { "36": 36, "24": 24, "12": 12 } as const;

export function LeasesOverview() {
  const { data: d, isLoading, error } = useLeasesOverview();
  const [win, setWin] = useState<keyof typeof WIN>("36");
  if (isLoading) return <Loading />;
  if (!d) return <Failed error={error} />;
  const n = WIN[win], stepM = n === 12 ? 1 : 3; // quarterly points keep the axis readable at 24/36 months
  const pts = d.rundown.slice(0, n + 1).filter((_, i) => i % stepM === 0).map((p) => ({ label: p.label, value: p.liability, compare: p.rou }));
  const pct = (a: number | null, b: number | null) => (a == null || !b ? null : ((a - b) / b) * 100);
  const steps = d.period?.steps ?? [];
  const doneSteps = steps.filter((s) => s.status === "done" || s.status === "warning").length;
  const cur = d.currency;
  const dl = pct(d.liability, d.lastLiability), dr = pct(d.rou, d.lastRou);
  return (
    <div className="mx-auto max-w-[1400px]">
      <div className="relative">
        <Halftone variant="building" className="pointer-events-none absolute top-0 right-0 hidden h-36 w-[40%] opacity-60 lg:block" />
        <LeasesHeader title="Lease Accounting"
          sub={d.period ? <>Period <b className="font-medium text-ink">{d.period.label}</b> · <b className="font-medium text-ink">{d.period.status === "locked" ? "locked" : steps.length ? "close in progress" : "open"}</b>{steps.length > 0 && <> · step {Math.min(doneSteps + 1, steps.length)} of {steps.length}</>} · functional currency {cur}</> : <>Functional currency {cur}</>}
          actions={<><Button href="/leases/imports">Import leases <Download aria-hidden className="size-3.5" /></Button><Button variant="primary" href="/leases/new">New lease <Plus aria-hidden className="size-3.5" /></Button></>} />
        <LeasesTabs active="/leases" />
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard icon={Scale} label="Lease liability" caption={d.lastLiability != null ? `${cur} ${fmt(d.lastLiability, 0)} last month` : "From the latest calculation"} value={`${cur} ${fmt(d.liability, 0)}`} footer={dl != null ? <Delta value={dl} suffix="vs last month" /> : undefined} />
        <KpiCard icon={Layers} label="Right-of-use assets" caption={d.lastRou != null ? `${cur} ${fmt(d.lastRou, 0)} last month` : "Net of depreciation"} value={`${cur} ${fmt(d.rou, 0)}`} footer={dr != null ? <Delta value={dr} suffix="vs last month" /> : undefined} />
        <KpiCard icon={Clock} label="Active leases" caption={d.limit != null ? `Approved, modified or expiring · of ${d.limit}` : "Approved, modified or expiring"} value={d.active} footer={<span className="inline-flex items-center gap-1.5 bg-s2-wash px-1.5 text-s2-ink"><span aria-hidden className="size-2 bg-s2" />{d.expiring.length} expiring within 12 months</span>} />
        <KpiCard icon={CalendarDays} label="Payments next 30 days" caption={d.next30 ? `${d.next30.count} lease${d.next30.count === 1 ? "" : "s"}${d.next30.due ? ` · due by ${d.next30.due}` : ""}` : "Not available"} value={`${cur} ${fmt(d.next30?.amount, 0)}`} footer={<Link href="/leases/register?view=active" className={linkCls}>View register <ArrowRight aria-hidden className="size-3" /></Link>} />
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1.6fr_1fr]">
        <Cell title="Liability rundown" sub={`Next ${n} months · ${cur}`} right={<Segmented size="sm" label="Window" value={win} onChange={setWin} items={[{ value: "36", label: "36M" }, { value: "24", label: "24M" }, { value: "12", label: "12M" }]} />}>
          {pts.length > 1 ? (
            <LineChart title="What you owe and your right-of-use assets, over time" data={pts} height={240} legend={["Lease liability", "Right-of-use asset"]} format={(v) => fmtCompact(v)}
              tooltip={(p) => <><div className="font-medium">{p.label}</div><div>Liability {fmtCompact(p.value)}</div><div className="text-subtle">ROU {fmtCompact(p.compare ?? 0)}</div></>} />
          ) : <p className="grid h-[240px] place-items-center border border-dashed border-line font-ui text-sm text-body">The rundown appears once approved leases have calculated schedules.</p>}
          {d.expiring.length > 0 && <p className="mt-2 truncate font-mono text-[0.66rem] tracking-[0.05em] text-subtle uppercase">{d.expiring.slice(0, 2).map((e) => `${e.code} ends ${e.end}`).join(" · ")}</p>}
        </Cell>
        <Cell title={d.period ? `Close · ${d.period.label}` : "Close"} right={steps.length > 0 && <span className="font-mono text-xs tabular-nums">{doneSteps} / {steps.length}</span>}>
          {steps.length ? (
            <>
              <div className="flex items-center gap-3"><ProgressBar value={(doneSteps / steps.length) * 100} label="Close progress" className="flex-1" /><span className="font-mono text-xs tabular-nums">{Math.round((doneSteps / steps.length) * 100)}%</span></div>
              <ol className="mt-4 grid gap-2.5 font-ui text-sm">
                {steps.map((s, i) => {
                  const done = s.status === "done" || s.status === "warning", on = i === doneSteps;
                  return (
                    <li key={s.id} aria-current={on ? "step" : undefined} className="flex items-center gap-3">
                      <span aria-hidden className={cn("size-4 border", done ? "border-line-2 bg-fill" : on ? "border-blue bg-blue" : "border-line-2")} />
                      <span className={cn(done ? "text-subtle line-through" : on ? "font-medium text-ink" : "text-body")}>{STEP_LABEL[s.id] ?? s.id}{done && <span className="sr-only"> (done)</span>}</span>
                      {s.status === "warning" && <span className="ml-auto font-mono text-[0.62rem] text-s2-ink uppercase">Warning</span>}
                    </li>
                  );
                })}
              </ol>
            </>
          ) : <p className="font-ui text-sm text-body">{d.period ? `${d.period.label} hasn’t been started yet.` : "No open period. Open one in setup."}</p>}
          <Button variant="primary" href={d.period ? "/leases/close" : "/leases/setup"} className="mt-5 w-full justify-center">{steps.length ? "Continue close" : d.period ? "Start close" : "Open setup"} <ArrowRight aria-hidden className="size-3.5" /></Button>
        </Cell>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1.4fr_1fr]">
        <Cell title={`Expiring in 12 months · ${d.expiring.length}`}>
          {d.expiring.length ? (
            <div className="-mx-5 overflow-x-auto">
              <table className="w-full font-ui text-sm">
                <thead><tr><th className={TH}>Code</th><th className={TH}>Name</th><th className={TH}>Landlord</th><th className={TH}>End date</th><th className={cn(TH, "text-right")}>Liability</th><th className={TH}><span className="sr-only">Decision</span></th></tr></thead>
                <tbody>
                  {d.expiring.map((l) => (
                    <tr key={l.id}>
                      <td className={TD}><Link href={leaseHref(l.id)} className="font-mono text-blue hover:underline">{l.code}</Link></td>
                      <td className={cn(TD, "max-w-56 truncate")} title={l.name}>{l.name}</td><td className={cn(TD, "max-w-48 truncate")}>{l.counterparty}</td><td className={TD}>{l.end}</td>
                      <td className={cn(TD, NUM)}>{fmt(l.liability)}</td>
                      <td className={TD}><Button size="sm" href={`${leaseHref(l.id)}?event=term`}>Renew / vacate</Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="font-ui text-sm text-body">No leases end in the next 12 months.</p>}
        </Cell>
        <Cell title="Inbox" right={<Link href="/leases/inbox" className={linkCls}>Open inbox <ArrowRight aria-hidden className="size-3" /></Link>}>
          <ul className="-mx-5 divide-y divide-line border-y border-line">
            {[["Waiting for you", d.inbox?.waiting], ["Submitted by you", d.inbox?.submitted]].map(([t, c]) => (
              <li key={String(t)} className="flex items-center gap-3 px-5 py-2.5">
                <Mail aria-hidden strokeWidth={1.5} className="size-4 shrink-0 text-blue" />
                <p className="min-w-0 flex-1 truncate font-ui text-sm text-ink">{t}</p>
                <span className="font-mono text-sm tabular-nums">{c ?? "-"}</span>
              </li>
            ))}
          </ul>
        </Cell>
      </div>
    </div>
  );
}
