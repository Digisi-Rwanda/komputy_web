"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Database, FlaskConical, Loader2 } from "lucide-react";
import { CardSelector } from "@/components/composed/card-selector";
import { Banner } from "@/components/blocks/dashboard/banner";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/komputy/ecl/link-button";
import { useSampleRun } from "@/lib/ecl/runs";
import { useUpdateOnboarding } from "@/lib/workspace/onboarding";

/** Creates the sample run, then continues in the real wizard (validate, compute, review). */
export function SampleRun() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const { mutate } = useSampleRun();
  const { mutate: onboard } = useUpdateOnboarding();
  const fired = useRef(false); // one POST even when effects run twice (dev strict mode)
  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    // The worker loads the bundled workbooks and validates them; the wizard follows along live.
    onboard({ sampleRun: "running" });
    mutate(undefined, {
      onSuccess: (r) => { onboard({ task: "ecl-first-run", done: true }); onboard({ sampleRun: "done" }); router.replace(`/ecl/runs/new/pd?run=${r.id}`); },
      onError: (e) => { onboard({ sampleRun: "none" }); setError(e.message); },
    });
  }, [mutate, onboard, router]);
  return error ? <Banner variant="error" title={error} />
    : <p className="flex items-center gap-3 rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5 p-5 text-sm text-content-default"><Loader2 aria-hidden className="size-4 text-brand-600 motion-safe:animate-spin" />Loading the sample PD, LGD and EAD workbooks...</p>;
}

/** Chooser: sample data or your own files. */
export function SampleChooser() {
  const router = useRouter();
  const [choice, setChoice] = useState("sample");
  return (
    <div className="flex flex-col gap-4">
      <CardSelector value={choice} onChange={setChoice} options={[
        { key: "sample", label: "Use sample data", icon: <FlaskConical className="size-4" />, description: "A small bank portfolio (Jan to Apr 2025, three segments). You validate and compute it like real data. It doesn't use a trial run." },
        { key: "own", label: "Use my own data", icon: <Database className="size-4" />, description: "Download templates, fill them, upload." },
      ]} />
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="brand" className="w-fit" text={choice === "sample" ? "Run sample" : "Start a new run"} onClick={() => router.push(choice === "sample" ? "/ecl/sample?run=1" : "/ecl/runs/new")} />
        {choice === "own" && <LinkButton href="/ecl/setup/templates" variant="outline" size="md">Download templates</LinkButton>}
      </div>
    </div>
  );
}
