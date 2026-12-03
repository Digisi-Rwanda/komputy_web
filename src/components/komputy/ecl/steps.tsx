"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Loader2,
  Play,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Banner } from "@/components/blocks/dashboard/banner";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { ProgressCircle } from "@/components/ui/progress-circle";
import { LinkButton } from "@/components/komputy/ecl/link-button";
import { WizardShell } from "@/components/komputy/ecl/wizard-shell";
import { showCode } from "@/lib/code";
import { date } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useCompute, useEclAccess } from "@/lib/ecl/runs";
import { useDraft, type Dataset } from "@/lib/ecl/wizard";

const DS: Dataset[] = ["pd", "lgd", "ead"];
const panel = "rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5";

/** Step 5 review: inputs, acknowledged warnings, settings, then Compute ECL. */
export function StepReview() {
  const d = useDraft(),
    router = useRouter();
  const run = useCompute(d.runId ?? "");
  const { canPrepare } = useEclAccess();
  const busy = run.isPending;
  const warnings = DS.flatMap((k) =>
    (d.files[k].criteria ?? [])
      .filter((c) => c.status === "warning")
      .map((c) => ({ k, c, comment: d.files[k].comment })),
  );
  const compute = () =>
    run.mutate(undefined, {
      onSuccess: () => {
        toast(`Started computing ${d.name}`);
        router.push(`/ecl/runs/new/compute?run=${d.runId}`);
      },
      onError: (e) => toast.error(e.message),
    });
  return (
    <WizardShell
      step={5}
      footer={
        <>
          <LinkButton
            href={`/ecl/runs/new/ead?run=${d.runId}`}
            variant="outline"
            icon={<ArrowLeft aria-hidden />}
          >
            Back
          </LinkButton>
          <Button
            variant="brand"
            size="sm"
            className="w-fit"
            loading={busy}
            icon={<Play className="size-4" />}
            text="Compute ECL"
            disabledTooltip={!canPrepare ? "You need the ECL analyst role to compute" : undefined}
            onClick={compute}
          />
        </>
      }
    >
      <div>
        <h2 className="text-lg font-display font-medium tracking-[-0.01em] text-content-emphasis">
          Review and compute
        </h2>
        <p className="text-sm text-content-subtle">
          Nothing is computed until you press Compute ECL. It runs in the
          background; you can leave this page.
        </p>
      </div>
      <section className={cn(panel, "overflow-x-auto")}>
        <table className="w-full min-w-[680px] text-sm">
          <caption className="border-b border-border-subtle px-5 py-3 text-left text-sm font-medium text-content-emphasis">
            Inputs
          </caption>
          <thead>
            <tr className="border-b border-border-subtle bg-bg-muted">
              {["File", "Rows", "Hash", "Validation", "Accepted"].map((h) => (
                <th
                  key={h}
                  scope="col"
                  className="px-5 py-2 text-left text-xs font-medium text-content-subtle"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {DS.map((k) => {
              const f = d.files[k],
                w = (f.criteria ?? []).filter(
                  (c) => c.status === "warning",
                ).length;
              return (
                <tr key={k}>
                  <td className="px-5 py-3 text-content-emphasis">
                    {f.name ?? "Not uploaded"}
                  </td>
                  <td className="px-5 tabular-nums">
                    {f.rows ? f.rows.toLocaleString("en-US") : "No data"}
                  </td>
                  <td className="px-5 font-mono text-xs">
                    {f.sha
                      ? `${f.sha.slice(0, 4)}...${f.sha.slice(-3)}`
                      : "No data"}
                  </td>
                  <td className="px-5">
                    <ToneBadge
                      tone={
                        f.outcome === "warnings" || w ? "warning" : "positive"
                      }
                    >
                      {f.outcome === "warnings"
                        ? `Passed with ${w || "some"} warning${w === 1 ? "" : "s"}`
                        : "Passed"}
                    </ToneBadge>
                  </td>
                  <td className="px-5 text-xs text-content-subtle">
                    {f.status === "accepted"
                      ? f.acceptedAt
                        ? `${date(f.acceptedAt.slice(0, 10))} ${f.acceptedAt.slice(11, 16)}`
                        : "Yes"
                      : "Not yet"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
      {warnings.length > 0 && (
        <Accordion type="single" collapsible className={cn(panel, "px-5")}>
          <AccordionItem value="w" className="border-none">
            <AccordionTrigger className="text-sm font-medium">
              Acknowledged warnings ({warnings.length})
            </AccordionTrigger>
            <AccordionContent>
              <ul className="flex flex-col gap-2">
                {warnings.map(({ k, c, comment }) => (
                  <li key={k + c.id} className="text-sm">
                    <span className="mr-1 font-mono text-xs text-content-subtle">
                      {showCode(c.id)}
                    </span>
                    {c.title}{" "}
                    <span className="text-content-subtle">
                      · {k.toUpperCase()}
                      {comment ? ` · "${comment}"` : ""}
                    </span>
                  </li>
                ))}
              </ul>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      )}
      <section className={cn(panel, "p-5")}>
        <h3 className="mb-4 text-sm font-medium text-content-emphasis">
          Settings
        </h3>
        <dl className="grid gap-4 sm:grid-cols-3">
          {[
            [
              "Reporting date",
              d.reportingDate ? date(d.reportingDate) : "From the EAD file",
            ],
            ["Currency", d.currency],
            ["Engine", d.engine],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-content-subtle">{k}</dt>
              <dd className="mt-1 text-sm text-content-emphasis">{v}</dd>
            </div>
          ))}
        </dl>
      </section>
      <Banner
        variant="info"
        title="This run counts towards your workspace's monthly run quota once computed. A failed run doesn't."
      />
    </WizardShell>
  );
}

const STAGES: { key: string; label: string }[] = [
  { key: "pd", label: "PD matrices and term structure" },
  { key: "lgd", label: "LGD collateral discounting" },
  { key: "ead", label: "EAD projection" },
  { key: "ecl", label: "ECL, cap and reconciliation" },
];

/** Step 6 compute: stage progress. Leaving and returning is safe. */
export function StepCompute() {
  const d = useDraft(),
    router = useRouter();
  const recompute = useCompute(d.runId ?? "");
  const { canPrepare } = useEclAccess();
  const busy = recompute.isPending;
  // Progress is the engine's own (engine_progress, pushed by realtime ecl.run.progress, polled as a fallback).
  const st = (k: string) => d.progress?.[k]?.status ?? "pending";
  const stagePct = (k: string) => (st(k) === "complete" ? 100 : Math.min(100, Math.max(0, d.progress?.[k]?.pct ?? 0)));
  const finished = d.phase !== "computing";
  const pct = finished ? 100 : Math.round(STAGES.reduce((a, s) => a + stagePct(s.key), 0) / STAGES.length);
  const startedAt = d.phase === "computing" && d.run ? Date.parse(d.run.updatedAt) : 0;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!startedAt) return;
    const t = setInterval(() => setNow(Date.now()), 1000); // clock only; no fake progress
    return () => clearInterval(t);
  }, [startedAt]);
  const elapsed = startedAt ? Math.max(0, Math.round((now - startedAt) / 1000)) : 0;
  const retry = () =>
    recompute.mutate(undefined, { onError: (e) => toast.error(e.message) });

  if (d.phase === "draft")
    return (
      <WizardShell step={6}>
        <Banner
          variant="info"
          title="Review the inputs and press Compute ECL to start."
          action={
            <LinkButton
              href={`/ecl/runs/new/review?run=${d.runId}`}
              variant="brand"
            >
              Go to review
            </LinkButton>
          }
        />
      </WizardShell>
    );
  if (d.phase === "compute-failed")
    return (
      <WizardShell step={6}>
        <section className={cn(panel, "flex flex-col gap-6 p-6 md:p-8")}>
          <div className="flex items-start gap-4">
            <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-bg-error text-content-error">
              <XCircle className="size-6" />
            </span>
            <div>
              <h2 className="text-lg font-display font-medium tracking-[-0.01em] text-content-emphasis">
                Compute failed
              </h2>
              <p className="mt-1 text-sm text-content-default">
                {d.failure?.message ??
                  "The calculation stopped. Check the inputs and try again."}
              </p>
              {d.failure?.stage && (
                <p className="mt-1 text-xs text-content-subtle">
                  Failed at the {d.failure.stage.toUpperCase()} stage
                </p>
              )}
            </div>
          </div>
          <ul className="flex flex-col gap-2">
            {STAGES.map((s) => (
              <li key={s.key} className="flex items-center gap-3 text-sm">
                {st(s.key) === "complete" ? (
                  <CheckCircle2 className="size-4 text-content-success" />
                ) : st(s.key) === "failed" ? (
                  <XCircle className="size-4 text-content-error" />
                ) : (
                  <Circle className="size-4 text-content-muted" />
                )}
                <span className="flex-1 text-content-default">{s.label}</span>
                <span className="text-xs capitalize text-content-subtle">
                  {st(s.key)}
                </span>
              </li>
            ))}
          </ul>
          <p className="font-mono text-xs text-content-subtle">
            Run {d.id}
            {d.failure?.ref ? ` · Ref ${d.failure.ref}` : ""}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="brand"
              size="sm"
              className="w-fit"
              text="Fix inputs"
              onClick={() => router.push(`/ecl/runs/new/pd?run=${d.runId}`)}
            />
            <Button
              variant="secondary"
              size="sm"
              className="w-fit"
              loading={busy}
              text="Retry compute"
              disabledTooltip={!canPrepare ? "You need the ECL analyst role to compute" : undefined}
              onClick={retry}
            />
            <Link
              href={`/contact?topic=support&run=${d.runId}${d.failure?.ref ? `&ref=${d.failure.ref}` : ""}`}
              className="text-sm text-brand-600 hover:underline"
            >
              Contact support with this run
            </Link>
          </div>
        </section>
        <Banner
          variant="info"
          title="Your files and acceptances are kept. A failed run does not use quota."
        />
      </WizardShell>
    );
  return (
    <WizardShell
      step={6}
      footer={
        finished ? (
          <LinkButton
            href={`/ecl/runs/${d.runId}/summary`}
            variant="brand"
            right={<ArrowRight aria-hidden />}
          >
            Open results and sign off
          </LinkButton>
        ) : undefined
      }
    >
      <h2 className="text-lg font-display font-medium tracking-[-0.01em] text-content-emphasis">
        {finished ? "ECL computed" : "Computing ECL..."}
      </h2>
      <section
        className={cn(
          panel,
          "grid items-center gap-10 p-6 md:grid-cols-[auto_1fr] md:p-8",
        )}
      >
        <div
          className="relative mx-auto size-48 text-brand-600"
          aria-label="Compute progress"
          role="img"
        >
          <ProgressCircle
            progress={pct / 100}
            strokeWidth={6}
            className="size-full text-brand-600"
          />
          <span className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-semibold tabular-nums text-content-emphasis">
              {pct} %
            </span>
            <span className="text-xs text-content-subtle">
              {finished
                ? "Done"
                : (STAGES.find((s) => st(s.key) === "running")?.label.split(
                    " ",
                  )[0] ?? "Queued")}
            </span>
          </span>
        </div>
        <div className="flex flex-col gap-3" aria-live="polite">
          {STAGES.map((s) => {
            const v = finished ? "complete" : st(s.key);
            return (
              <p key={s.key} className="flex items-center gap-3 text-sm">
                {v === "complete" ? (
                  <CheckCircle2 className="size-4 text-content-success" />
                ) : v === "running" ? (
                  <Loader2 className="size-4 text-brand-600 motion-safe:animate-spin" />
                ) : (
                  <Circle className="size-4 text-content-muted" />
                )}
                <span
                  className={cn(
                    "flex-1",
                    v === "pending"
                      ? "text-content-subtle"
                      : "text-content-emphasis",
                  )}
                >
                  {s.label}
                  {(s.key === "pd" || s.key === "lgd") && (
                    <span className="ml-2 text-xs text-content-subtle">
                      parallel
                    </span>
                  )}
                </span>
                <span className="font-mono text-xs capitalize text-content-subtle">
                  {v === "complete" ? "Done" : v}
                </span>
              </p>
            );
          })}
          {!finished && (
            <p className="border-t border-border-subtle pt-3 text-xs text-content-subtle">
              Elapsed {String(Math.floor(elapsed / 60)).padStart(2, "0")}:
              {String(elapsed % 60).padStart(2, "0")}
            </p>
          )}
        </div>
      </section>
      {!finished && (
        <Banner
          variant="info"
          title={
            <span className="inline-flex items-center gap-2">
              <span className="size-1.5 animate-pulse rounded-full bg-current" />
              You can close this tab. We&apos;ll notify you and your reviewers
              when it&apos;s done.
            </span>
          }
          action={<LinkButton href="/ecl/runs">Back to runs</LinkButton>}
        />
      )}
    </WizardShell>
  );
}

/** Step 7: review happens on the run itself (maker checker); this step hands over to it. */
export function StepSignOff() {
  const d = useDraft(),
    router = useRouter();
  useEffect(() => {
    if (d.runId && d.phase !== "draft" && d.phase !== "computing")
      router.replace(`/ecl/runs/${d.runId}/summary`);
  }, [d.runId, d.phase, router]);
  return (
    <WizardShell step={7}>
      <Banner
        variant="info"
        title="Compute the run before signing off."
        action={
          <LinkButton
            href={`/ecl/runs/new/compute?run=${d.runId ?? ""}`}
            variant="brand"
          >
            Go to compute
          </LinkButton>
        }
      />
    </WizardShell>
  );
}
