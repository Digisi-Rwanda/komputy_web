"use client";

import { GridColumn, GridSection } from "@/components/marketing/atoms/grid-section";
import { SectionHeading } from "@/components/marketing/atoms/section-heading";
import {
  howItWorksContent,
  howItWorksToggle,
  type HowItWorksContent,
  type HowItWorksService,
  type ValidationStatus,
} from "@/content/landing/how-it-works";
import { cn } from "@/lib/utils";
import { useState } from "react";

const statusTone: Record<ValidationStatus, string> = {
  passed: "bg-green-50 text-green-700",
  warning: "bg-amber-50 text-amber-700",
  error: "bg-red-50 text-red-700",
};

/** "Same six steps, every service.": step grid with an ECL / Leases toggle and the matching validation report. */
export function HowItWorks({ content = howItWorksContent }: { content?: HowItWorksContent }) {
  const [service, setService] = useState<HowItWorksService>("ecl");
  const report = content.reports[service];

  return (
    <GridSection className="border-y">
      <GridColumn className="border-x pb-10 pt-10 sm:pt-20">
        <div className="flex flex-col gap-6 px-4 sm:flex-row sm:items-end sm:justify-between sm:px-10">
          <div>
            <span className="text-xs font-medium text-neutral-600">{content.label}</span>
            <SectionHeading title={content.title} className="mt-3" />
          </div>
          <div role="tablist" aria-label="Service" className="flex w-fit rounded-lg border border-neutral-200 bg-neutral-50 p-0.5">
            {howItWorksToggle.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={service === t.id}
                onClick={() => setService(t.id)}
                className={cn(
                  "rounded-md px-3 py-1 text-sm font-medium transition-colors",
                  service === t.id ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-500 hover:text-neutral-800",
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="border-grid-border mt-10 grid grid-cols-1 border-y sm:grid-cols-2 lg:grid-cols-3">
          {content.steps.map((s, i) => (
            <div
              key={s.n}
              className={cn(
                "border-grid-border flex flex-col gap-2 px-4 py-6 sm:px-10",
                i < content.steps.length - 1 && "max-sm:border-b",
                i % 2 === 0 && "sm:max-lg:border-r",
                i < 4 && "sm:max-lg:border-b",
                i % 3 !== 2 && "lg:border-r",
                i < 3 && "lg:border-b",
              )}
            >
              <span className="flex size-6 items-center justify-center rounded-md border border-neutral-200 bg-white text-xs font-semibold text-neutral-700">
                {s.n}
              </span>
              <h3 className="text-sm font-semibold text-neutral-900">{s.title}</h3>
              <p key={service} className="animate-popover-in text-sm text-neutral-500 motion-reduce:animate-none">
                {s[service]}
              </p>
            </div>
          ))}
        </div>

        <div className="px-4 pt-10 sm:px-10">
          <div className="mx-auto max-w-[560px] rounded-xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-neutral-900">{report.title}</p>
              <div className="flex gap-1.5 text-xs font-medium">
                {(Object.keys(report.counts) as ValidationStatus[]).map((k) => (
                  <span key={k} className={cn("rounded-md px-1.5 py-0.5 capitalize", statusTone[k])}>
                    {report.counts[k]} {k}
                  </span>
                ))}
              </div>
            </div>
            <ul className="mt-4 divide-y divide-neutral-100 text-sm">
              {report.rows.map((r) => (
                <li key={r.code} className="flex items-center gap-3 py-2">
                  <span className="w-12 shrink-0 font-mono text-xs text-neutral-500">{r.code}</span>
                  <span className="min-w-0 grow text-neutral-700">{r.text}</span>
                  <span className={cn("shrink-0 rounded-md px-1.5 py-0.5 text-xs font-medium", statusTone[r.status])}>{r.note}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm font-medium text-red-600">{report.action}</p>
          </div>
        </div>
      </GridColumn>
    </GridSection>
  );
}
