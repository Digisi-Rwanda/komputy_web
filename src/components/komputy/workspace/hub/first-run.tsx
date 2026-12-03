import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/komputy/workspace/shared/link-button";

const STEPS = ["Set up segments and collateral", "Upload PD, LGD and EAD", "Compute and sign off"];

/** Brand-new workspace hero: three steps and two ways to start. */
export function FirstRun() {
  return (
    <section aria-labelledby="first-run" className="flex flex-col gap-6">
      <div>
        <h1 id="first-run" className="text-content-emphasis font-display text-2xl font-semibold tracking-tight sm:text-3xl">Let&apos;s get your first provision computed</h1>
        <p className="text-content-subtle mt-1 text-sm">Three workbooks in, a signed off ECL out.</p>
      </div>
      <ol className="border-border-subtle bg-border-subtle grid gap-px overflow-hidden rounded-xl border md:grid-cols-3">
        {STEPS.map((s, i) => (
          <li key={s} className="bg-bg-default flex flex-col gap-2 p-5">
            <span className="bg-brand-50 text-brand-700 inline-flex size-7 items-center justify-center rounded-full font-mono text-sm font-medium">{i + 1}</span>
            <span className="text-content-emphasis text-sm">{s}</span>
          </li>
        ))}
      </ol>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="border-brand-200 bg-brand-50/40 flex flex-col gap-3 rounded-xl border p-5">
          <Badge variant="violetGradient">Recommended · doesn&apos;t use trial runs</Badge>
          <h2 className="text-content-emphasis text-base font-display font-medium tracking-[-0.01em]">Try with sample data</h2>
          <p className="text-content-subtle flex-1 text-sm">A full run on 60 loans in about two minutes.</p>
          <LinkButton href="/ecl/sample?run=1" text="Run sample" variant="brand" />
        </div>
        <div className="border-border-subtle bg-bg-default flex flex-col gap-3 rounded-xl border p-5">
          <Badge variant="gray">Your data</Badge>
          <h2 className="text-content-emphasis text-base font-display font-medium tracking-[-0.01em]">Start with my data</h2>
          <p className="text-content-subtle flex-1 text-sm">Fill the three templates and upload them.</p>
          <div className="flex items-center gap-4">
            <LinkButton href="/ecl/runs/new" text="New run" variant="secondary" />
            <Link href="/ecl/setup/templates" className="text-content-emphasis text-sm underline-offset-2 hover:underline">Download templates</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
