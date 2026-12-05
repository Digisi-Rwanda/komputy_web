"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import {
  DateField,
  Field,
  Input,
  Select,
  Textarea,
} from "@/components/app/atoms/Field";
import { ProgressBar, Skeleton } from "@/components/app/atoms/Misc";
import { toast } from "@/components/app/molecules/Toast";
import { ApiError } from "@/lib/api/client";
import { useDefaults, useSetup } from "@/lib/hooks/ecl-module";
import { useQuota } from "@/lib/hooks/ecl-runs";
import { useCreateRun, useUpdateRun, withRun, type RunFields } from "@/lib/hooks/ecl-wizard";
import type { WizardV } from "@/lib/app/adapters/wizard";
import {
  Section,
  WizardFooter,
  WizardHeader,
  useWizard,
} from "./wizard";

const mono = "font-mono text-[0.68rem] tracking-[0.06em] text-body uppercase";
const CURRENCIES = ["USD", "RWF", "EUR", "KES", "UGX", "TZS"];
const lastMonthEnd = () => {
  const d = new Date();
  d.setDate(0);
  return d;
};

/** P12 · Run details. Continue creates the draft (POST) or saves it (PATCH); the id then rides in ?run=. */
export function DetailsScreen() {
  const { id, q, run } = useWizard();
  if (id && q.isPending) return <Skeleton className="h-[32rem] w-full" />;
  // key: the form re-seeds when the draft loads or changes
  return <Details key={run?.id ?? "new"} run={run} />;
}

function Details({ run }: { run?: WizardV }) {
  const router = useRouter();
  const defaults = useDefaults();
  const setup = useSetup();
  const quota = useQuota();
  const create = useCreateRun();
  const update = useUpdateRun(run?.id);
  const e = lastMonthEnd();
  const [d, setD] = useState({
    name: run?.name ?? `${e.toLocaleString("en-GB", { month: "short" })} ${e.getFullYear()} month end`,
    description: run?.description ?? "",
    date: run?.date ?? "",
    currency: run?.currency ?? "",
  });
  const set = (p: Partial<typeof d>) => setD((x) => ({ ...x, ...p }));
  const currency = d.currency || defaults.data?.currency || "USD";
  const [tried, setTried] = useState(false);
  const [server, setServer] = useState<Record<string, string>>({});
  useEffect(() => void document.getElementById("rn-name")?.focus(), []);
  const locked = !!run && !run.editable;
  const err = {
    name: (!d.name.trim() && "Give the run a name.") || server.name,
    date: server.reportingDate,
  };
  const show = (k: keyof typeof err) => (tried ? err[k] || undefined : undefined);
  const pending = create.isPending || update.isPending;
  const next = async () => {
    setTried(true);
    if (err.name) return document.getElementById("rn-name")?.focus();
    if (locked) return router.push(withRun("/ecl/runs/new/pd", run!.id));
    const body: RunFields & { name: string } = { name: d.name.trim(), description: d.description.trim() || null, reportingDate: d.date || null, currency };
    try {
      setServer({});
      if (run) {
        const changed = Object.fromEntries(Object.entries(body).filter(([k, v]) => v !== ({ name: run.name, description: run.description || null, reportingDate: run.date || null, currency: run.currency } as Record<string, unknown>)[k]));
        if (Object.keys(changed).length) await update.mutateAsync(changed);
        router.push(withRun("/ecl/runs/new/pd", run.id));
      } else {
        const r = await create.mutateAsync(body);
        // Keep the draft in history so Back from PD returns to it, not to an empty form.
        router.replace(withRun("/ecl/runs/new", r.id));
        router.push(withRun("/ecl/runs/new/pd", r.id));
      }
    } catch (x) {
      if (x instanceof ApiError && x.isValidation && Object.keys(x.fields).length) setServer(x.fields);
      else toast(x instanceof Error ? x.message : "Couldn't save the run. Try again.");
    }
  };
  const segs = setup.data?.segments.filter((s) => s.active) ?? [];
  const thresholds = setup.data?.thresholds ?? [];
  const reviewer = defaults.data?.reviewers.find((r) => r.id === defaults.data?.reviewerId)?.name;
  const qd = quota.data;
  const used = (qd?.used ?? 0) + (run ? 0 : 1);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <WizardHeader at="details" caption="Run details · PD · LGD · EAD" />
      <div className="grid lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Section aria-labelledby="rn-title" className="p-6 lg:p-8">
          <div className="max-w-3xl">
            <h2
              id="rn-title"
              className="flex flex-wrap items-center gap-3 font-display text-2xl tracking-[-0.02em] text-ink"
            >
              <span aria-hidden className="size-3 bg-blue" />
              Run details
              <span className={`${mono} text-ink`}>· Step 0 of 4</span>
            </h2>
            <p className="mt-2 max-w-xl font-ui text-[0.95rem] text-body">
              Name the run and confirm the settings it will use. You can change
              these until you compute.
            </p>
            <form
              noValidate
              onSubmit={(e) => (e.preventDefault(), next())}
              className="mt-6 grid gap-5"
            >
              {locked && (
                <p role="status" className="border border-line bg-fill px-4 py-3 font-ui text-sm text-ink">
                  {run!.ref} is {run!.status.replace("-", " ")}, so its details can&apos;t change. Duplicate it from the runs list to start a new draft.
                </p>
              )}
              <Field id="rn-name" label="Run name *" error={show("name")}>
                <Input
                  id="rn-name"
                  required
                  maxLength={200}
                  disabled={locked}
                  aria-invalid={!!show("name") || undefined}
                  value={d.name}
                  onChange={(e) => set({ name: e.target.value })}
                  className="h-11 text-[0.95rem]"
                />
              </Field>
              <Field
                id="rn-desc"
                label={
                  <>
                    Description <span className="text-subtle">(optional)</span>
                  </>
                }
              >
                <Textarea
                  id="rn-desc"
                  maxLength={2000}
                  disabled={locked}
                  value={d.description}
                  onChange={(e) => set({ description: e.target.value })}
                  className="[&_textarea]:min-h-18"
                />
              </Field>
              <div className="grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-2">
                <Field
                  id="rn-date"
                  label={
                    <>
                      Reporting date <span className="text-subtle">(optional)</span>
                    </>
                  }
                  hint={<span className={mono}>Blank = the EAD file&apos;s date</span>}
                  error={show("date")}
                >
                  <DateField
                    id="rn-date"
                    disabled={locked}
                    aria-invalid={!!show("date") || undefined}
                    value={d.date}
                    onValueChange={(v) => set({ date: v })}
                    className="[&_input]:h-11"
                  />
                </Field>
                <Field
                  id="rn-cur"
                  label="Currency *"
                  hint={<span className={mono}>Default from setup</span>}
                >
                  <Select
                    id="rn-cur"
                    required
                    disabled={locked}
                    value={currency}
                    onChange={(e) => set({ currency: e.target.value })}
                    className="[&_select]:h-11"
                  >
                    {[...new Set([currency, ...CURRENCIES])].map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </Select>
                </Field>
              </div>
<div aria-describedby="rn-seg-hint">
                <p className="font-ui text-[0.8rem] text-body">Segments in scope</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {setup.isPending ? (
                    <Skeleton className="h-7 w-64" />
                  ) : segs.length ? (
                    segs.map((s) => (
                      <span key={s.id} className="inline-flex h-7 max-w-full items-center truncate border border-line-2 bg-white px-2.5 font-ui text-sm text-ink">
                        {s.name}
                      </span>
                    ))
                  ) : (
                    <span className="font-ui text-sm text-body">No active segments in setup. The engine uses the segments in your files.</span>
                  )}
                </div>
                <p id="rn-seg-hint" className={`mt-2 ${mono}`}>
                  From setup · {segs.length} active · rows in other segments are reported as exceptions
                </p>
              </div>
              <div className="flex flex-wrap items-start gap-3 border border-line-blue bg-wash px-4 py-3">
                <div className="flex-1">
                  <p className={`${mono} text-ink`}>
                    Thresholds · {thresholds.length} rules
                  </p>
                  <p className="mt-1 font-ui text-[0.8rem] text-body">
                    {setup.isPending
                      ? "Loading…"
                      : thresholds.slice(0, 4).map((t) => `${t.label} ${t.value}${t.unit === "percent" ? "%" : ""}`).join(" · ") || "Workspace defaults"}
                  </p>
                </div>
                <Link
                  href="/ecl/setup"
                  className="inline-flex items-center gap-1 font-mono text-[0.7rem] tracking-[0.05em] text-blue uppercase hover:underline"
                >
                  Edit in setup{" "}
                  <ArrowUpRight strokeWidth={1.5} className="size-3.5" />
                </Link>
              </div>
              <button type="submit" hidden />
            </form>
          </div>
        </Section>
        <Section
          aria-label="This run"
          className="border-line-blue bg-wash p-6 max-lg:border-t-0 lg:border-l-0"
        >
          <p className="flex items-center gap-2.5 font-mono text-sm tracking-[0.06em] text-ink uppercase">
            <span aria-hidden className="size-2.5 bg-blue" />
            This run
          </p>
          <dl className="mt-5 grid font-mono text-[0.72rem] tracking-[0.05em] uppercase [&>div]:border-b [&>div]:border-line [&>div]:py-4 [&>div:first-child]:pt-0">
            <div>
              <dt className="text-body">Quota</dt>
              <dd className="mt-1.5 text-sm text-ink tabular-nums">
                {!qd ? "…" : qd.unlimited ? `${used} this month · no limit` : `${used} of ${qd.limit} this month${run ? "" : " (with this run)"}`}
              </dd>
              {qd && !qd.unlimited && (
                <ProgressBar
                  value={Math.min(100, (used / qd.limit!) * 100)}
                  label="Runs used this month"
                  className="mt-3 h-1.5"
                />
              )}
            </div>
            <div>
              <dt className="text-body">Default reviewer</dt>
              <dd className="mt-1.5 font-ui text-base tracking-normal text-ink normal-case">
                {defaults.isPending ? "…" : (reviewer ?? "Chosen when you submit")}
              </dd>
            </div>
            <div>
              <dt className="text-body">Engine</dt>
              <dd className="mt-1.5 text-sm text-ink">
                <span className="normal-case">{run?.engine ?? "Latest release"}</span>
              </dd>
            </div>
            <div>
              <dt className="text-body">Collateral types</dt>
              <dd className="mt-1.5 text-sm text-ink">{setup.data ? setup.data.collateral.filter((c) => c.active).length : "…"}</dd>
            </div>
          </dl>
          <p className="mt-4 font-ui text-sm text-body">
            Starting from a previous run?
          </p>
          <Link
            href="/ecl/runs"
            className="mt-1 inline-flex items-center gap-1.5 font-mono text-[0.8rem] tracking-[0.05em] text-blue uppercase hover:underline"
          >
            Duplicate from runs{" "}
            <ArrowRight strokeWidth={1.5} className="size-4" />
          </Link>
        </Section>
      </div>
      <WizardFooter nextLabel={run || locked ? "Continue to data" : "Create run & continue"} onNext={next} pending={pending} />
    </div>
  );
}
