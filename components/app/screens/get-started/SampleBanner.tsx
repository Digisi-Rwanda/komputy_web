"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Banner } from "@/components/app/molecules/Cards";
import { linkCls } from "@/components/app/screens/ecl/parts";
import { useRun } from "@/lib/hooks/ecl-module";
import type { ModRun } from "@/lib/app/adapters/module";

/** Shown when the run on screen is the sample run (run DTO `sample` flag), not from the URL. */
export function SampleBanner({ run }: { run?: Pick<ModRun, "ref" | "loans" | "sample"> | null }) {
  if (!run?.sample) return null;
  return (
    <Banner closable className="mb-5" action={<Link href="/ecl/runs/new" className={linkCls}>Start with my data <ArrowRight className="size-3" /></Link>}>
      <span className="mr-2 font-mono text-[0.72rem] tracking-[0.05em] text-blue uppercase">Sample data</span>
      {run.ref} uses {run.loans ? `${run.loans} ` : ""}demo loans. Nothing here affects your workspace or your monthly run quota.
    </Banner>
  );
}

/** For screens that only know a run id (e.g. run pages): fetches the run and shows the banner if it is a sample. */
export function SampleRunBanner({ runId }: { runId?: string }) {
  return <SampleBanner run={useRun(runId).data} />;
}
