"use client";
import { ArrowDown, ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/app/atoms/Button";
import { Label } from "@/components/app/atoms/Misc";
import { Halftone } from "@/components/app/molecules/Halftone";
import { toast } from "@/components/app/molecules/Toast";
import { useRouter } from "next/navigation";
import { downloadTemplate, useComputedRuns, useSampleRun, useSetup } from "@/lib/hooks/ecl-module";
import { Cell, Grid } from "../hub/Cell";

const STEP_LABELS = ["Set up segments and collateral", "Upload PD, LGD and EAD", "Compute and sign off"];
const NEEDS = [
  [
    "PD",
    "PD · Monthly staging snapshots",
    "Loan ID · Reporting month · Staging · Loan amount · Segment",
  ],
  [
    "LGD",
    "LGD · Customer collateral",
    "Customer ID · Loan ID · Collateral type · Collateral value",
  ],
  [
    "EAD",
    "EAD · Loan exposures",
    "Loan ID · Segment · Reporting date · Maturity date · EIR",
  ],
];
const template = (code: string) => () => void downloadTemplate(code);
const ALL = () => ["PD", "LGD", "EAD"].forEach((k, i) => setTimeout(() => void downloadTemplate(k), i * 800)); // browsers block back-to-back downloads

export function GetStarted() {
  const router = useRouter();
  const setup = useSetup();
  const runs = useComputedRuns();
  const sample = useSampleRun();
  const own = (runs.data ?? []).filter((r) => !r.sample);
  // Done flags from real state: setup has an active segment + collateral; a non-sample run computed; one signed off.
  const done = [
    !!setup.data && setup.data.segments.some((x) => x.active) && setup.data.collateral.length > 0,
    own.length > 0,
    own.some((r) => r.status === "signed_off"),
  ];
  const cur = done.indexOf(false);
  const STEPS = STEP_LABELS.map((l, i) => [l, setup.isPending || runs.isPending ? "todo" : done[i] ? "done" : i === cur ? "current" : "todo"] as const);
  const runSample = () =>
    sample.mutate(undefined, {
      onSuccess: (r) => router.push(`/ecl/runs/${r.id}`),
      onError: (e) => toast(e.message),
    });
  return (
    <div className="grid gap-6">
      <header>
        <Label>Get started</Label>
        <h1 className="mt-3 font-display text-[2rem] leading-tight tracking-[-0.03em] text-ink">
          Let&apos;s get your first provision computed
        </h1>
        <p className="mt-1 font-ui text-base text-body">
          Three workbooks in, a signed-off ECL out.
        </p>
      </header>

      <ol
        aria-label="Steps"
        className="grid border-t border-l border-line sm:grid-cols-3"
      >
        {STEPS.map(([s, st], i) => (
          <li
            key={s}
            aria-current={st === "current" ? "step" : undefined}
            className={cn(
              "relative flex items-center gap-3 border-r border-b border-line px-5 py-5 font-ui text-[0.95rem] text-ink",
              st === "current" && "border-l-2 border-l-blue bg-wash",
            )}
          >
            <span className="font-display text-xl text-body tabular-nums">
              {i + 1}
            </span>
            {st === "done" && (
              <span className="grid size-5 shrink-0 place-items-center bg-s1 text-white">
                <Check aria-label="done" strokeWidth={3} className="size-3.5" />
              </span>
            )}
            <span className="max-w-40">{s}</span>
          </li>
        ))}
      </ol>

      <Grid className="md:grid-cols-[1fr_1fr]">
        <Cell
          aria-labelledby="c-sample"
          className="relative overflow-hidden bg-wash"
        >
          <Label>Recommended · Doesn&apos;t use trial runs</Label>
          <h2
            id="c-sample"
            className="mt-4 font-display text-[1.4rem] tracking-[-0.02em] text-ink"
          >
            Try with sample data
          </h2>
          <p className="mt-1 font-ui text-sm text-body">
            A full run on 60 loans in about two minutes.
          </p>
          <Button
            variant="primary"
            onClick={runSample}
            loading={sample.isPending}
            className="relative z-10 mt-6"
          >
            Run sample <ArrowRight aria-hidden className="size-3.5" />
          </Button>
          <Halftone
            variant="bars"
            className="pointer-events-none absolute right-4 bottom-0 w-40 xl:w-48"
          />
        </Cell>
        <Cell aria-labelledby="c-own">
          <Label>Your data</Label>
          <h2
            id="c-own"
            className="mt-4 font-display text-[1.4rem] tracking-[-0.02em] text-ink"
          >
            Start with my data
          </h2>
          <p className="mt-1 font-ui text-sm text-body">
            Fill the three templates and upload them.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Button href="/ecl/runs/new">New run</Button>
            <Button onClick={ALL}>
              Download templates <ArrowDown aria-hidden className="size-3.5" />
            </Button>
          </div>
        </Cell>
      </Grid>

      <section aria-labelledby="h-need">
        <Label as="h2">
          <span id="h-need">What you&apos;ll need</span>
        </Label>
        <Grid className="mt-4 md:grid-cols-3">
          {NEEDS.map(([code, title, cols]) => (
            <Cell key={code} as="div" className="flex flex-col">
              <p className="flex items-start gap-3 font-ui text-sm text-ink">
                <span className="grid h-6 shrink-0 place-items-center border border-line-blue bg-wash px-1.5 font-mono text-[0.66rem] text-blue">
                  {code}
                </span>
                {title}
              </p>
              <p className="mt-4 font-mono text-[0.72rem] leading-relaxed tracking-[0.04em] text-ink uppercase">
                {cols}
              </p>
              <button
                type="button"
                onClick={template(code)}
                className="mt-6 inline-flex items-center gap-1 self-start font-mono text-[0.72rem] tracking-[0.05em] text-blue uppercase underline underline-offset-4 hover:text-blue-hover focus-visible:outline-2 focus-visible:outline-blue"
              >
                Template <ArrowDown aria-hidden className="size-3.5" />
                <span className="sr-only">for {code}</span>
              </button>
            </Cell>
          ))}
        </Grid>
      </section>
    </div>
  );
}
