"use client";

import { PdMatrix } from "@/components/komputy/charts/pd-matrix";
import { Waterfall } from "@/components/komputy/charts/waterfall";
import { getMovement, getPdMatrix } from "@/content/demo";
import { linksFeatureContent } from "@/content/landing/links-feature";
import { cn } from "@/lib/utils";

const panel = "mx-auto w-full max-w-[560px] rounded-xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-6";

/** Retail PD transition matrix from the mock run. */
export function MatricesGraphic() {
  const m = getPdMatrix();
  return (
    <div className="flex size-full items-center">
      <div className={cn(panel, "origin-center scale-[0.8] sm:scale-100")}>
        <PdMatrix rows={m.rows} cols={m.cols} values={m.values} caption="Retail · pooled Jan to Sep 2026" />
      </div>
    </div>
  );
}

/** EAD x PD x LGD, discount, ECL: one loan's build up, each step revealed in turn. */
export function BuildUpGraphic({ isActive }: { isActive: boolean }) {
  const steps = linksFeatureContent.buildUp;
  return (
    <div className="flex size-full items-center">
      <div className={panel}>
        <p className="text-xs font-medium text-neutral-500">Loan LN 004182 · Stage 2 · Sep 2026</p>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {steps.map((s, i) => (
            <div
              key={s.label}
              className={cn(
                "rounded-lg border px-3 py-2 transition-[opacity,transform] duration-500 motion-reduce:transition-none",
                i === steps.length - 1 ? "border-orange-200 bg-orange-50" : "border-neutral-200 bg-neutral-50",
                isActive ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
              )}
              style={{ transitionDelay: isActive ? `${i * 120}ms` : "0ms" }}
            >
              <p className="text-[11px] font-medium text-neutral-500">{s.label}</p>
              <p className="mt-1 font-mono text-sm font-semibold text-neutral-900">{s.value}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-neutral-500">EAD capped at outstanding · 46 exceptions logged</p>
      </div>
    </div>
  );
}

/** Aug to Sep ECL movement waterfall. */
export function MovementGraphic() {
  return (
    <div className="flex size-full items-center">
      <div className={panel}>
        <Waterfall steps={getMovement()} title="ECL movement, Aug to Sep" height={200} />
      </div>
    </div>
  );
}
