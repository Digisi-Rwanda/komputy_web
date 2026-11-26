"use client";

import { showcaseDemoData } from "@/content/landing/product-showcase";
import { StatusBadge } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";
import { motion } from "motion/react";
import { useEffect } from "react";
import { AnimatedNumber } from "../parts/animated-number";
import { DemoChrome, StepMark } from "../parts/demo-chrome";
import { useDemoStep } from "../parts/use-demo-step";

const { eclFiles: files, eclChecks: checks, eclStages: stages } = showcaseDemoData;
const STEPS = files.length + checks.length + 1;
const stageColors = ["bg-green-500", "bg-amber-500", "bg-red-500"];
const money = (v: number) => `RWF ${(v / 1e6).toFixed(2)}M`;

/** ECL run: three uploads, validation checks ticking, then stage cards and the total counting up. */
export function EclDemo({ active = true, onLoadChange }: { active?: boolean; onLoadChange?: (loaded: boolean) => void }) {
  useEffect(() => onLoadChange?.(true), [onLoadChange]);
  const step = useDemoStep(active, STEPS);
  const checked = Math.max(0, step - files.length);
  const computed = step >= STEPS;
  const total = stages.reduce((s, x) => s + x.ecl, 0);

  return (
    <DemoChrome
      section="ECL"
      title="March 2026 provision run"
      meta={
        <StatusBadge variant={computed ? "success" : "pending"}>{computed ? "Ready for sign off" : "Validating"}</StatusBadge>
      }
    >
      <div className="grid gap-3 sm:grid-cols-3">
        {files.map((f, i) => (
          <div key={f} className="rounded-lg border border-neutral-200 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-sm font-medium text-neutral-800">{f}</span>
              <StepMark done={step > i} busy={step === i} />
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-neutral-100">
              <motion.div
                className="h-full rounded-full bg-neutral-900"
                initial={false}
                animate={{ width: step > i ? "100%" : step === i ? "45%" : "0%" }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 rounded-lg border border-neutral-200">
        <div className="border-b border-neutral-200 px-4 py-2.5 text-xs font-medium uppercase text-neutral-500">
          Validation checks {checked > 0 && `(${Math.min(checked, checks.length)}/${checks.length})`}
        </div>
        <ul className="divide-y divide-neutral-100">
          {checks.map((c, i) => (
            <li key={c} className={cn("flex items-center gap-3 px-4 py-2.5 text-sm transition-colors", checked > i ? "text-neutral-800" : "text-neutral-400")}>
              <StepMark done={checked > i} busy={checked === i && step >= files.length} />
              {c}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-4">
        {stages.map((s, i) => (
          <motion.div
            key={s.label}
            className="rounded-lg border border-neutral-200 p-3"
            initial={false}
            animate={{ opacity: computed ? 1 : 0.4, y: computed ? 0 : 6 }}
            transition={{ duration: 0.4, delay: computed ? i * 0.1 : 0 }}
          >
            <div className="flex items-center gap-1.5 text-xs text-neutral-500">
              <span className={cn("size-2 rounded-full", stageColors[i])} />
              {s.label} · {s.loans.toLocaleString("en-US")} loans
            </div>
            <div className="mt-1 text-base font-semibold text-neutral-900">
              <AnimatedNumber value={s.ecl} run={computed} format={money} />
            </div>
          </motion.div>
        ))}
        <motion.div
          className="rounded-lg bg-neutral-900 p-3 text-white"
          initial={false}
          animate={{ opacity: computed ? 1 : 0.4 }}
          transition={{ duration: 0.4, delay: computed ? 0.3 : 0 }}
        >
          <div className="text-xs text-neutral-400">Total ECL</div>
          <div className="mt-1 text-base font-semibold">
            <AnimatedNumber value={total} run={computed} format={money} duration={1.6} />
          </div>
        </motion.div>
      </div>
    </DemoChrome>
  );
}
