"use client";
import { useState } from "react";
import { ArrowRight, CalendarDays, Clock, Layers, Plus, Scale, TrendingUp } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/app/atoms/Button";
import { ProgressBar } from "@/components/app/atoms/Misc";
import { Delta } from "@/components/app/atoms/Numbers";
import { Banner, KpiCard } from "@/components/app/molecules/Cards";
import { Segmented } from "@/components/app/molecules/Controls";
import { Halftone } from "@/components/app/molecules/Halftone";
import { LineChart, fmtCompact } from "@/components/app/charts";
import { STEP_LABEL, dateLabel } from "@/lib/app/adapters/leases";
import { useLeasesOverview } from "@/lib/hooks/leases";
import { Cell, Failed, LeasesHeader, Loading, fmt } from "./parts";
import { LeaseRegister, type View } from "./Register";
import { CpiUpdate } from "./CpiUpdate";
import { Approvals } from "./Secondary";

const WIN = { "36": 36, "24": 24, "12": 12 } as const;

/** The Leases page: the summary, what needs you (approvals, month-end), then every lease. */
export function LeasesOverview({ view = "all" }: { view?: View }) {
  const { data: d, isLoading, error } = useLeasesOverview();
  const [cpi, setCpi] = useState(false);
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
        <LeasesHeader title="Leases"
          sub={d.period ? <>Month <b className="font-medium text-ink">{d.period.label}</b> · <b className="font-medium text-ink">{d.period.status === "locked" ? "locked" : steps.length ? "month-end in progress" : "open"}</b>{steps.length > 0 && <> · step {Math.min(doneSteps + 1, steps.length)} of {steps.length}</>} · functional currency {cur}</> : <>Functional currency {cur}</>}
          actions={<><Button onClick={() => setCpi(true)}>Inflation (CPI) update <TrendingUp aria-hidden className="size-3.5" /></Button><Button variant="primary" href="/leases/add">Add leases <Plus aria-hidden className="size-3.5" /></Button></>} />
        {cpi && <CpiUpdate open onClose={() => setCpi(false)} />}
      </div>

      {d.untranslated.length > 0 && (
        <Banner tone="warning" className="mt-4" action={<Button size="sm" href="/leases/setup">Add exchange rates</Button>}>
          Leases in {d.untranslated.join(", ")} are left out of these totals until their exchange rates are in Settings.
        </Banner>
      )}
      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard icon={Scale} label="What you owe (lease liability)" caption={d.lastLiability != null ? `${cur} ${fmt(d.lastLiability, 0)} last month` : "From the latest calculation"} value={`${cur} ${fmt(d.liability, 0)}`} footer={dl != null ? <Delta value={dl} suffix="vs last month" /> : undefined} />
        <KpiCard icon={Layers} label="Right-of-use assets" caption={d.lastRou != null ? `${cur} ${fmt(d.lastRou, 0)} last month` : "Net of depreciation"} value={`${cur} ${fmt(d.rou, 0)}`} footer={dr != null ? <Delta value={dr} suffix="vs last month" /> : undefined} />
        <KpiCard icon={Clock} label="Active leases" caption={d.limit != null ? `Approved, modified or expiring · of ${d.limit}` : "Approved, modified or expiring"} value={d.active} footer={<span className="inline-flex items-center gap-1.5 bg-s2-wash px-1.5 text-s2-ink"><span aria-hidden className="size-2 bg-s2" />{d.expiring.length} expiring within 12 months</span>} />
        <KpiCard icon={CalendarDays} label="Payments next 30 days" caption={d.next30 ? `${d.next30.count} lease${d.next30.count === 1 ? "" : "s"}${d.next30.due ? ` · first due ${dateLabel(d.next30.due)}` : ""}` : "Not available"} value={`${cur} ${fmt(d.next30?.amount, 0)}`} />
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1.6fr_1fr]">
        <Cell title="What you owe, month by month" sub={`Next ${n} months · ${cur}`} right={<Segmented size="sm" label="Window" value={win} onChange={setWin} items={[{ value: "36", label: "36M" }, { value: "24", label: "24M" }, { value: "12", label: "12M" }]} />}>
          {pts.length > 1 ? (
            <LineChart title="What you owe and your right-of-use assets, over time" data={pts} height={240} legend={["What you owe", "Right-of-use asset"]} format={(v) => fmtCompact(v)}
              tooltip={(p) => <><div className="font-medium">{p.label}</div><div>Liability {fmtCompact(p.value)}</div><div className="text-subtle">Asset {fmtCompact(p.compare ?? 0)}</div></>} />
          ) : <p className="grid h-[240px] place-items-center border border-dashed border-line font-ui text-sm text-body">The rundown appears once approved leases have calculated schedules.</p>}
          {d.expiring.length > 0 && <p className="mt-2 truncate font-mono text-[0.66rem] tracking-[0.05em] text-subtle uppercase">{d.expiring.slice(0, 2).map((e) => `${e.code} ends ${e.end}`).join(" · ")}</p>}
        </Cell>
        <Cell title={d.period ? `Month-end · ${d.period.label}` : "Month-end"} right={steps.length > 0 && <span className="font-mono text-xs tabular-nums">{doneSteps} / {steps.length}</span>}>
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
          ) : <p className="font-ui text-sm text-body">{d.period ? `${d.period.label} hasn’t been started yet.` : "No month is open yet. Open one in Settings."}</p>}
          <Button variant="primary" href={d.period ? "/leases/close" : "/leases/setup"} className="mt-5 w-full justify-center">{steps.length ? "Continue month-end" : d.period ? "Start month-end" : "Open settings"} <ArrowRight aria-hidden className="size-3.5" /></Button>
        </Cell>
      </div>

      <div className="mt-3"><Approvals /></div>

      <LeaseRegister key={view} view={view} />
    </div>
  );
}
