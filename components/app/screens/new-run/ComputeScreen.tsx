"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, ArrowRight, Bell, Check, Clock, Copy, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/app/atoms/Button";
import { Spinner } from "@/components/app/atoms/Spinner";
import { StatusChip } from "@/components/app/atoms/StatusChip";
import { ConfirmModal } from "@/components/app/molecules/Overlays";
import { toast } from "@/components/app/molecules/Toast";
import { ApiError } from "@/lib/api/client";
import { toCompute } from "@/lib/app/adapters/wizard";
import { useCancelCompute, useCompute, withRun } from "@/lib/hooks/ecl-wizard";
import { Section, WizardGate, WizardHeader, useWizard } from "./wizard";

const mono = "font-mono text-[0.68rem] tracking-[0.05em] text-body uppercase";
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const money = (v: string | null) => (v == null ? "-" : Number(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));

function useNow(on: boolean) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!on) return;
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => (clearTimeout(first), clearInterval(id));
  }, [on]);
  return now;
}

/** P23 · Compute. Progress: SSE ecl.run.progress invalidates the run, plus a 5s poll (useWizardRun). */
export function ComputeScreen() {
  return (
    <WizardGate>
      <Compute />
    </WizardGate>
  );
}

function Compute() {
  const { id, run, dto } = useWizard();
  const router = useRouter();
  const c = toCompute(dto!);
  const retry = useCompute(id);
  const cancel = useCancelCompute(id);
  const live = c.state === "running" || c.state === "queued";
  const now = useNow(live);
  const elapsed = c.startedAt && now ? Math.max(0, (now - c.startedAt) / 1000) : (c.secs ?? 0);
  const cur = c.engines.findIndex((e) => e.status === "now");
  const errorAt = c.engines.findIndex((e) => e.status === "error");
  // Announce the finish once, only if this page watched it happen.
  const was = useRef(c.state);
  useEffect(() => {
    if (was.current !== c.state && c.state === "done") toast(`${run!.ref} computed · results ready`);
    if (was.current !== c.state && c.state === "failed") toast(`${run!.ref} stopped`);
    was.current = c.state;
  }, [c.state, run]);
  const fixStep = ["pd", "lgd", "ead"].includes(c.failure?.stage.toLowerCase() ?? "") ? c.failure!.stage.toLowerCase() : "review";
  const doRetry = () => retry.mutate(undefined, { onError: (e) => toast(e.message) });
  const doCancel = () =>
    cancel.mutate(undefined, {
      onSuccess: () => (toast("Computation cancelled · nothing saved"), router.push(withRun("/ecl/runs/new/review", id))),
      onError: (e) => toast(e instanceof ApiError && e.status === 409 ? "This run isn't computing any more." : e.message),
    });

  if (c.state === "idle")
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
        <WizardHeader at="compute" caption="Not started" />
        <Section className="mx-auto grid w-full max-w-4xl justify-items-center gap-3 p-8 text-center font-ui text-sm text-body">
          <p>{run!.ref} hasn&apos;t been sent to the engine yet. Review the inputs and start computation there.</p>
          <Button variant="primary" href={withRun("/ecl/runs/new/review", id)}>Review inputs</Button>
        </Section>
      </div>
    );

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <WizardHeader
        at="compute"
        caption={live ? (c.state === "queued" ? "Queued" : "In progress") : c.state === "failed" ? "Stopped" : "Done"}
        status={<StatusChip status={c.state === "failed" ? "failed" : c.state === "done" ? "complete" : "computing"} className="h-8" />}
      />
      {c.state === "failed" ? (
        <div role="alert" className="flex items-center gap-3 border border-s3/30 bg-s3-wash px-4 py-3 font-ui text-sm text-ink">
          <AlertCircle aria-hidden strokeWidth={1.5} className="size-5 shrink-0 text-bad" />
          Computation stopped. No results were saved; your inputs stay in the draft.
        </div>
      ) : (
        <p className={cn(mono, "text-center text-ink")}>
          {run!.ref} · {run!.name} · prepared by {run!.createdBy} · inputs locked
        </p>
      )}

      <Section aria-labelledby="cmp-h" className={cn("mx-auto w-full max-w-4xl p-4 sm:p-6", c.state === "failed" && "border-s3/60")}>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          {c.state === "failed" ? (
            <span className="grid size-20 shrink-0 place-items-center border-2 border-bad text-bad"><X strokeWidth={1.5} className="size-12" /></span>
          ) : (
            <div className={cn("grid size-36 shrink-0 place-items-center border-[6px]", c.state === "done" ? "border-s1" : c.state === "queued" ? "border-line-2" : "border-blue")}>
              <span className="text-center">
                {c.state === "queued" ? (
                  <Clock aria-label="Queued" strokeWidth={1.5} className="mx-auto size-10 text-body" />
                ) : (
                  <span role="progressbar" aria-label="Compute progress" aria-valuenow={c.pct} aria-valuemin={0} aria-valuemax={100} className="block font-display text-[2.6rem] leading-none tracking-[-0.03em] text-ink tabular-nums">
                    {c.pct}%
                  </span>
                )}
                <span className={cn(mono, "mt-2 block text-ink")}>
                  {c.state === "done" ? "Complete" : c.state === "queued" ? "Queued" : `Step ${Math.max(0, cur) + 1} of ${c.engines.length}`}
                </span>
              </span>
            </div>
          )}
          <div className="min-w-0">
            <h2 id="cmp-h" className="font-display text-[1.8rem] leading-tight tracking-[-0.03em] text-ink">
              {c.failure?.cancelled
                ? "Computation cancelled"
                : c.state === "failed"
                ? `Computation failed${errorAt >= 0 ? ` at ${c.engines[errorAt].name}` : c.failure?.stage ? ` at ${c.failure.stage}` : ""}`
                : c.state === "done"
                  ? "Your ECL is ready"
                  : c.state === "queued"
                    ? "Waiting for the engine"
                    : "Computing your ECL"}
            </h2>
            {c.state === "failed" ? (
              <p className="font-ui text-base font-medium break-words text-ink">{c.failure?.message ?? "The engine stopped without a message."}</p>
            ) : c.state === "done" ? (
              <p className="font-ui text-base text-body tabular-nums">
                {run!.currency} {money(dto!.totalEcl)} · {dto!.loans.toLocaleString("en-US")} loans · coverage{" "}
                {dto!.coverage != null ? `${(Number(dto!.coverage) * 100).toFixed(2)}%` : "-"}
                {c.secs != null && ` · ${clock(c.secs)}`}
              </p>
            ) : c.state === "queued" ? (
              <p className="font-ui text-base text-body" aria-live="polite">
                Queued behind another computation in this workspace. It starts on its own; you can leave this page.
              </p>
            ) : (
              <p className="font-ui text-base text-body tabular-nums" aria-live="off">
                Elapsed {clock(elapsed)} · large portfolios can take several minutes
              </p>
            )}
          </div>
        </div>

        <ol className="mt-6 border border-line">
          {c.engines.map((e) => {
            const spent = e.status === "done" ? e.secs : e.status === "now" && e.startedAt && now ? (now - e.startedAt) / 1000 : null;
            return (
              <li key={e.key} aria-current={e.status === "now" ? "step" : undefined} className="flex items-start gap-4 border-b border-line px-4 py-3 last:border-b-0">
                <span className="mt-1 grid size-4 shrink-0 place-items-center">
                  {e.status === "done" ? <span className="grid size-4 place-items-center bg-s1 text-white"><Check aria-label="done" strokeWidth={3} className="size-3" /></span>
                    : e.status === "error" ? <span aria-label="failed" className="size-4 bg-s3" />
                    : e.status === "now" ? <Spinner label={`${e.name} running`} className="size-4 text-blue" />
                    : <span aria-label="not started" className="size-4 border border-line-2" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn("block font-ui text-[0.95rem]", e.status === "now" ? "text-blue" : e.status === "error" ? "text-bad" : "text-ink")}>{e.name}</span>
                  <span className="block font-ui text-sm text-body">{e.status === "error" && c.failure ? c.failure.message : e.sub}</span>
                </span>
                <span className="font-mono text-[0.8rem] text-ink tabular-nums">
                  {spent != null ? clock(spent) : e.status === "todo" && c.state === "failed" ? <span className="font-ui text-body">not started</span> : "-"}
                </span>
              </li>
            );
          })}
        </ol>

        {c.state === "failed" ? (
          <div className="mt-4 border border-line">
            {c.failure?.affectedLoans != null && !c.failure.cancelled && (
              <p className="px-4 py-2.5 font-ui text-sm text-ink">
                Scope: {c.failure.affectedLoans.toLocaleString("en-US")} loans in the exposure file. Fix the input named above, then retry.
              </p>
            )}
            <p className={cn(mono, "flex flex-wrap items-center gap-2 border-t border-line px-4 py-2.5 text-ink first:border-t-0")}>
              {c.failure?.ref && (
                <button type="button" aria-label="Copy job reference" onClick={() => (navigator.clipboard?.writeText(c.failure!.ref!), toast("Reference copied"))} className="text-body hover:text-ink focus-visible:outline-2 focus-visible:outline-blue">
                  <Copy strokeWidth={1.5} className="size-4" />
                </button>
              )}
              {c.failure?.ref && <>Ref <span className="normal-case">{c.failure.ref}</span> · </>}stage {c.failure?.stage || "unknown"}{c.failure?.at && ` · ${c.failure.at}`}
            </p>
          </div>
        ) : c.state === "done" ? (
          <div className="mt-4 flex flex-wrap items-center gap-3 border border-s1/30 bg-s1-wash px-4 py-3 font-ui text-sm text-ink">
            <Check aria-hidden strokeWidth={2} className="size-4 text-s1" />
            Results saved to {run!.ref}. Submit it for review from the run page.
          </div>
        ) : (
          <>
            <p className="mt-4 flex items-center gap-3 border border-line-blue bg-wash px-4 py-3 font-ui text-sm text-ink">
              <Bell aria-hidden strokeWidth={1.5} className="size-[18px] shrink-0 text-blue" />
              You can leave this page. We&apos;ll notify you when it&apos;s done.
            </p>
            <p className={cn(mono, "mt-3 flex items-center gap-2 text-ink")}>
              <span aria-hidden className="size-2 bg-blue motion-safe:animate-pulse" /> Live · {run!.ref} · engine <span className="normal-case">{run!.engine}</span>
            </p>
          </>
        )}
      </Section>

      {c.state === "failed" && (
        <div className="mx-auto flex w-full max-w-4xl flex-wrap justify-center gap-3">
          <Button href={withRun(`/ecl/runs/new/${fixStep}`, id)}>Edit inputs</Button>
          <Button variant="primary" loading={retry.isPending} onClick={doRetry}>Retry</Button>
        </div>
      )}

      <div className="sticky bottom-0 z-20 -mx-4 -mb-4 border-t border-line bg-white px-4 py-3 lg:-mx-6 lg:-mb-6 lg:px-6">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
          <Link href="/ecl/runs" className="inline-flex items-center gap-2 font-mono text-[0.75rem] tracking-[0.05em] text-blue uppercase hover:text-blue-hover">
            <ArrowLeft strokeWidth={1.5} className="size-4" /> Back to runs
          </Link>
          <span className="ml-auto" />
          {live && (
            <ConfirmModal
              danger
              title="Cancel this computation?"
              description="Nothing is saved and the run won't count towards your monthly limit. Your inputs stay in the draft."
              confirmLabel="Cancel computation"
              cancelLabel="Keep computing"
              onConfirm={doCancel}
              trigger={<button type="button" disabled={cancel.isPending} className="font-mono text-[0.75rem] tracking-[0.05em] text-bad uppercase hover:underline focus-visible:outline-2 focus-visible:outline-blue">Cancel computation</button>}
            />
          )}
          {c.state === "failed" ? (
            <Button href={`mailto:support@komputy.com?subject=${encodeURIComponent(`${run!.ref} compute failed${c.failure?.ref ? ` · ${c.failure.ref}` : ""}`)}`}>Contact support</Button>
          ) : (
            <Button variant="primary" href={c.state === "done" ? `/ecl/runs/${id}` : undefined} disabledReason={live ? "Available when compute finishes" : undefined} className="h-10 px-5">
              View results <ArrowRight strokeWidth={1.5} className="size-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
