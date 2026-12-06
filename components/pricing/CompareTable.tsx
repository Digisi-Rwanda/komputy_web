import { Check, Minus } from "lucide-react";
import { Hl } from "@/components/atoms/Hl";
import { Section, SectionHead } from "@/components/atoms/Section";
import { ScrubWords } from "@/components/motion/ScrubWords";
import { cn } from "@/lib/cn";
import { comparisonGroups, plans, type Cell } from "@/lib/content/pricing";

const cols = "grid grid-cols-3 md:grid-cols-[1.5fr_1fr_1fr_1fr]";

function Value({ v }: { v: Cell }) {
  if (v === true) return <><Check className="mx-auto size-4 text-blue" strokeWidth={2} aria-hidden /><span className="sr-only">Included</span></>;
  if (v === false) return <><Minus className="mx-auto size-4 text-mark" strokeWidth={1.5} aria-hidden /><span className="sr-only">Not included</span></>;
  // add-ons read as "optional extra" in ochre
  return /add-on/i.test(v) ? <span className="bg-ochre-wash px-1.5 py-0.5 font-mono text-[0.72rem] uppercase text-ochre-ink">{v}</span> : <>{v}</>;
}

/** Full feature comparison. Div grid (not <table>) so the plan header can stay sticky under the site header. */
export function CompareTable() {
  return (
    <Section label="Compare plans">
      <SectionHead title={<ScrubWords className="font-display text-h2">Compare every <Hl>detail.</Hl></ScrubWords>} intro="The full list, for procurement and for the curious." />
      <div role="table" aria-label="Plan comparison" className="mt-16 border border-line text-[0.95rem]">
        <div role="row" className={cn(cols, "sticky top-[78px] z-20 border-b border-line bg-paper")}>
          <span role="columnheader" className="hidden md:block"><span className="sr-only">Feature</span></span>
          {plans.map((p) => (
            <span key={p.id} role="columnheader" className={cn("border-line px-2 py-4 text-center font-mono text-tag uppercase md:border-l", "recommended" in p && "bg-wash text-blue")}>{p.name}</span>
          ))}
        </div>
        {comparisonGroups.map((g) => (
          <div key={g.group} role="rowgroup">
            <div role="row" className="border-b border-line px-4 pt-6 pb-2 font-mono text-tag uppercase text-blue md:px-6">
              <span role="rowheader">{g.group}</span>
            </div>
            {g.rows.map((r) => (
              <div key={r.label} role="row" className={cn(cols, "border-b border-line last:border-b-0 hover:bg-gutter")}>
                <span role="rowheader" className="col-span-3 px-4 pt-3 text-ink md:col-span-1 md:px-6 md:py-3.5">{r.label}</span>
                {r.cells.map((c, i) => (
                  <span key={i} role="cell" className={cn("flex items-center justify-center px-2 py-3 text-center text-ink-2 md:border-l md:border-line md:py-3.5", i === 1 && "md:bg-wash")}>
                    <Value v={c} />
                  </span>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </Section>
  );
}
