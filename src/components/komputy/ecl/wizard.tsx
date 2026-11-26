"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Banner } from "@/components/blocks/dashboard/banner";
import { DataStep } from "@/components/komputy/ecl/data-step";
import { StepSetup } from "@/components/komputy/ecl/step-setup";
import {
  StepCompute,
  StepReview,
  StepSignOff,
} from "@/components/komputy/ecl/steps";
import {
  getLocal,
  maxStep,
  resetDraft,
  STEPS,
  useDraft,
  type Step,
} from "@/lib/ecl/wizard";

/**
 * Routes /ecl/runs/new/[step]. `?run=<id>` (re)opens a run from the API; `?new=1` starts fresh.
 * Enforces the gate: you can't skip ahead of accepted data.
 */
export function Wizard({ step }: { step: Step }) {
  const d = useDraft(),
    router = useRouter(),
    sp = useSearchParams();
  const idx = STEPS.indexOf(step);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const run = sp.get("run");
    if (run) {
      if (getLocal().runId !== run) resetDraft(run);
    } else if (
      sp.get("new") === "1" ||
      (step === "setup" && getLocal().runId)
    ) {
      resetDraft();
      if (sp.toString()) router.replace("/ecl/runs/new/setup");
    }
    setReady(true);
  }, [sp, router, step]);
  useEffect(() => {
    if (!ready || d.loading || d.error) return;
    if (idx > 0 && !d.runId) router.replace("/ecl/runs/new/setup");
    else if (idx > maxStep(d))
      router.replace(`/ecl/runs/new/${STEPS[maxStep(d)]}?run=${d.runId}`);
  }, [ready, idx, d, router]);

  if (!ready || d.loading)
    return (
      <div className="m-8 h-[480px] animate-pulse rounded-xl bg-bg-subtle" />
    );
  if (d.error)
    return (
      <div className="m-8">
        <Banner variant="error" title={d.error.message} />
      </div>
    );
  if (step === "setup") return <StepSetup />;
  if (step === "pd" || step === "lgd" || step === "ead")
    return <DataStep key={step} k={step} />;
  if (step === "review") return <StepReview />;
  if (step === "compute") return <StepCompute />;
  return <StepSignOff />;
}
