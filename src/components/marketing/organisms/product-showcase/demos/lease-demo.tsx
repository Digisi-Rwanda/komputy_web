"use client";

import { showcaseDemoData } from "@/content/landing/product-showcase";
import { StatusBadge } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";
import { motion } from "motion/react";
import { useEffect } from "react";
import { DemoChrome, StepMark } from "../parts/demo-chrome";
import { useDemoStep } from "../parts/use-demo-step";

const { leaseSteps: steps, leaseRollForward: bars } = showcaseDemoData;
const max = Math.max(...bars.map((b) => Math.abs(b.value)));

/** IFRS 16 month end: close checklist completing step by step while the roll forward bars grow. */
export function LeaseDemo({ active = true, onLoadChange }: { active?: boolean; onLoadChange?: (loaded: boolean) => void }) {
  useEffect(() => onLoadChange?.(true), [onLoadChange]);
  const step = useDemoStep(active, steps.length, 800);
  const closed = step >= steps.length;

  return (
    <DemoChrome
      section="Leases"
      title="Close March 2026"
      meta={<StatusBadge variant={closed ? "success" : "pending"}>{closed ? "Period closed" : `Step ${step + 1} of ${steps.length}`}</StatusBadge>}
    >
      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <ol className="flex flex-col gap-2">
          {steps.map((s, i) => (
            <li
              key={s}
              className={cn(
                "flex items-center gap-3 rounded-lg border px-3 py-2.5 text-sm transition-colors duration-300",
                step > i ? "border-green-200 bg-green-50 text-neutral-800" : step === i ? "border-neutral-300 text-neutral-800" : "border-neutral-200 text-neutral-400",
              )}
            >
              <StepMark done={step > i} busy={step === i} />
              {s}
            </li>
          ))}
        </ol>
        <div className="rounded-lg border border-neutral-200 p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium uppercase text-neutral-500">Lease liability roll forward</span>
            <span className="text-neutral-400">RWF M</span>
          </div>
          <div className="mt-4 flex h-56 items-end gap-3">
            {bars.map((b, i) => {
              const shown = step > i || closed;
              return (
                <div key={b.label} className="flex h-full grow flex-col items-center justify-end gap-1.5">
                  <span className={cn("text-xs font-medium tabular-nums transition-opacity", shown ? "text-neutral-700" : "opacity-0")}>{b.value}</span>
                  <motion.div
                    className={cn("w-full rounded-t-md", b.value < 0 ? "bg-red-300" : i === 0 || i === bars.length - 1 ? "bg-violet-500" : "bg-violet-300")}
                    initial={false}
                    animate={{ height: shown ? `${(Math.abs(b.value) / max) * 80}%` : "4%" }}
                    transition={{ type: "spring", stiffness: 160, damping: 22 }}
                  />
                  <span className="text-[11px] text-neutral-500">{b.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </DemoChrome>
  );
}
