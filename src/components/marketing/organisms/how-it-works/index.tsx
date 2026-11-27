"use client";

import { GridColumn, GridSection } from "@/components/marketing/atoms/grid-section";
import { SectionHeading } from "@/components/marketing/atoms/section-heading";
import {
  howItWorksContent,
  howItWorksToggle,
  type HowItWorksContent,
  type HowItWorksService,
} from "@/content/landing/how-it-works";
import { cn } from "@/lib/utils";
import { useState } from "react";

/** "Same six steps, every service.": step grid with an ECL / Leases toggle. */
export function HowItWorks({ content = howItWorksContent }: { content?: HowItWorksContent }) {
  const [service, setService] = useState<HowItWorksService>("ecl");

  return (
    <GridSection className="border-y">
      <GridColumn className="border-x pt-10 sm:pt-20">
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

        <div className="border-grid-border mt-10 grid grid-cols-1 border-t sm:grid-cols-2 lg:grid-cols-6">
          {content.steps.map((s, i) => (
            <div
              key={s.n}
              className={cn(
                "border-grid-border flex flex-col gap-2 px-4 py-6 sm:px-10 lg:px-5",
                i < content.steps.length - 1 && "max-sm:border-b",
                i % 2 === 0 && "sm:max-lg:border-r",
                i < 4 && "sm:max-lg:border-b",
                i < content.steps.length - 1 && "lg:border-r",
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

      </GridColumn>
    </GridSection>
  );
}
