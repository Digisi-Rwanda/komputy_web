"use client";

import { showcaseDemoData } from "@/content/landing/product-showcase";
import { StatusBadge } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "motion/react";
import { useEffect } from "react";
import { DemoChrome, StepMark } from "../parts/demo-chrome";
import { useDemoStep } from "../parts/use-demo-step";

const files = showcaseDemoData.reportFiles;

/** Run bundle: report files generate one by one, then an export toast slides in. */
export function ReportingDemo({ active = true, onLoadChange }: { active?: boolean; onLoadChange?: (loaded: boolean) => void }) {
  useEffect(() => onLoadChange?.(true), [onLoadChange]);
  const step = useDemoStep(active, files.length + 1, 650);
  const exported = step > files.length;

  return (
    <DemoChrome
      section="Reports"
      title="Run bundle · ECL March 2026"
      meta={<StatusBadge variant="neutral">Run #128 · reproducible</StatusBadge>}
    >
      <div className="rounded-lg border border-neutral-200">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] border-b border-neutral-200 px-4 py-2.5 text-xs font-medium uppercase text-neutral-500">
          <span>File</span>
          <span>Status</span>
        </div>
        <ul className="divide-y divide-neutral-100">
          {files.map((f, i) => (
            <li key={f} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
              <span className={cn("flex items-center gap-3 truncate text-sm transition-colors", step > i ? "text-neutral-800" : "text-neutral-400")}>
                <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-neutral-200 bg-neutral-50 text-[10px] font-semibold uppercase text-neutral-500">
                  {f.split(".").pop()}
                </span>
                <span className="truncate">{f}</span>
              </span>
              <StepMark done={step > i} busy={step === i} />
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-4 flex justify-end">
        <span
          className={cn(
            "rounded-lg border px-4 py-2 text-sm font-medium transition-colors",
            exported ? "border-black bg-black text-white" : "border-neutral-200 text-neutral-400",
          )}
        >
          Export bundle
        </span>
      </div>
      <div className="relative mt-6 h-16">
        <AnimatePresence>
          {exported && (
            <motion.div
              className="absolute right-0 top-0 flex items-center gap-3 rounded-lg border border-neutral-200 bg-white px-4 py-3 text-sm shadow-lg"
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ type: "spring", stiffness: 300, damping: 26 }}
            >
              <StepMark done />
              <span className="text-neutral-800">Bundle exported · {files.length} files with run evidence</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DemoChrome>
  );
}
