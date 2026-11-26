"use client";

import Link from "next/link";
import { Loader2 } from "lucide-react";
import { ProgressBar } from "@/components/ui/progress-bar";
import type { EclRun as Run } from "@/lib/ecl/types";

const STAGES: [string, string][] = [
  ["pd", "Building PD term structures"],
  ["lgd", "Discounting collateral"],
  ["ead", "Projecting EAD"],
  ["ecl", "Computing ECL and reconciling totals"],
  ["workbooks", "Writing output workbooks"],
];

/** Live engine progress from the run's engine_progress (realtime ecl.run.progress refreshes it). */
export function RunLive({ run }: { run: Run }) {
  if (run.status !== "computing" && run.status !== "validating") return null;
  const p = run.progress ?? {};
  const pct = run.status === "computing" ? Math.round(STAGES.reduce((a, [k]) => a + (p[k]?.status === "complete" ? 100 : Math.min(100, p[k]?.pct ?? 0)), 0) / STAGES.length) : null;
  const current = STAGES.find(([k]) => p[k]?.status === "running")?.[1] ?? (run.status === "validating" ? "Validating inputs" : "Queued");
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-3 rounded-xl border border-brand-200 bg-brand-50/60 p-4">
      <div className="flex items-center gap-2 text-sm text-content-emphasis">
        <Loader2 aria-hidden className="size-4 animate-spin text-brand-600" />
        <span className="font-medium">{`${run.stepLabel ?? "Computing"}: ${current}`}</span>
        {pct != null && <span className="ml-auto tabular-nums text-content-subtle">{pct} %</span>}
      </div>
      {pct != null && <ProgressBar value={pct} max={100} className="bg-brand-100 [&>div]:bg-brand-600" />}
      <p className="text-sm text-content-default">
        <Link href={`/ecl/runs/new/${run.status === "computing" ? "compute" : "pd"}?run=${run.id}`} className="font-medium text-brand-700 hover:underline">
          Open the run wizard
        </Link>
      </p>
    </div>
  );
}
