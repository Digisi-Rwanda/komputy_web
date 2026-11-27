"use client";

import { SlideUp } from "@/components/marketing/atoms/slide-up";
import {
  pricingHero,
  pricingPlans,
  type BillingPeriod,
  type PricingPlan,
} from "@/content/pages/pricing";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

type Props = { hero?: typeof pricingHero; plans?: PricingPlan[] };

/** Pricing hero with the monthly/yearly toggle, then the plans side by side with everything included in each card. */
export function PricingPlans({
  hero = pricingHero,
  plans = pricingPlans,
}: Props) {
  const [period, setPeriod] = useState<BillingPeriod>("monthly");

  return (
    <>
      <div className="grid-section relative overflow-clip px-4 [.grid-section_~_&_>_div]:border-t-0">
        <div className="relative z-0 mx-auto max-w-grid-width border-b border-grid-border">
          <div className="pointer-events-none absolute inset-0 border-x border-grid-border [mask-image:linear-gradient(transparent,black)]" />
          <div className="relative px-4 pb-8 pt-16 sm:px-8">
            <SlideUp offset={20} className="max-w-2xl">
              <h1 className="mt-5 text-balance font-display text-4xl font-medium text-neutral-900 sm:text-5xl sm:leading-[1.15]">
                {hero.title}
              </h1>
              <p className="mt-4 text-lg text-neutral-600 sm:text-xl">
                {hero.subtitle}
              </p>
            </SlideUp>
            <SlideUp delay={100} className="mt-10">
              <div
                role="group"
                aria-label="Billing period"
                className="inline-flex items-center gap-1 rounded-xl border border-neutral-200 bg-neutral-100"
              >
                {hero.periods.map(({ value, label }) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={value === period}
                    onClick={() => setPeriod(value)}
                    className={cn(
                      "flex h-10 items-center gap-2 rounded-xl px-3 text-xs font-medium text-neutral-800 transition-colors",
                      value === period
                        ? "bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.02),0_1px_3px_0_rgba(0,0,0,0.08)]"
                        : "hover:bg-neutral-200/30",
                    )}
                  >
                    {label}
                    {value === "yearly" && (
                      <span className="whitespace-nowrap rounded-full border border-blue-200 bg-blue-100 px-2 text-xs font-medium text-blue-900">
                        {hero.yearlyBadge}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </SlideUp>
          </div>
        </div>
      </div>

      <div className="grid-section relative overflow-clip px-4 [.grid-section_~_&_>_div]:border-t-0">
        <div className="relative z-0 mx-auto max-w-grid-width border-x border-y border-grid-border">
          <SlideUp
            delay={200}
            className="grid grid-cols-1 gap-2 p-2 sm:grid-cols-2 lg:grid-cols-4"
          >
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={cn(
                  "flex flex-col rounded-xl border bg-neutral-50 p-4",
                  plan.popular
                    ? "border-neutral-900/20 bg-white shadow-sm"
                    : "border-neutral-150",
                )}
              >
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-medium tracking-[-0.02em] text-neutral-800">
                    {plan.name}
                  </h3>
                  {plan.popular && (
                    <span className="rounded-full bg-violet-200 px-1.5 pb-1 pt-[5px] text-[0.5rem] font-semibold uppercase leading-[1.1] text-violet-900">
                      Most popular
                    </span>
                  )}
                </div>
                <p className="mt-1 flex flex-wrap items-baseline gap-x-1 font-medium">
                  <span className="whitespace-nowrap text-xl tabular-nums xl:text-2xl tracking-[-0.02em] text-neutral-800">
                    {plan.price[period]}
                  </span>
                  {plan.unit && (
                    <span className="whitespace-nowrap text-sm text-neutral-900/50">
                      {plan.unit}
                    </span>
                  )}
                </p>
                <p className="mt-1 text-xs font-medium text-neutral-500">
                  {plan.description}
                </p>
                <Link
                  href={plan.cta.href}
                  className={cn(
                    "mt-6 flex h-9 items-center justify-center rounded-[10px] border px-3 text-sm transition-all",
                    plan.popular
                      ? "border-black bg-black text-white hover:ring-4 hover:ring-neutral-200"
                      : "border-neutral-150 bg-white text-neutral-900 shadow-[0_1px_3px_0_rgba(0,0,0,0.03)] hover:bg-neutral-100",
                  )}
                >
                  {plan.cta.label}
                </Link>
                <h4 className="mt-7 px-1 text-sm font-semibold text-neutral-800">
                  What&apos;s included
                </h4>
                <div className="mt-3 flex flex-col gap-5 px-1">
                  {plan.groups.map((g) => (
                    <div key={g.title}>
                      <p className="text-xs font-medium uppercase tracking-wide text-neutral-400">
                        {g.title}
                      </p>
                      <ul className="mt-2 flex flex-col gap-2 text-sm text-neutral-600">
                        {g.items.map((t) => (
                          <li key={t} className="flex items-start gap-2">
                            <Check
                              aria-hidden
                              className="mt-0.5 size-4 shrink-0 text-neutral-500"
                            />
                            {t}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </SlideUp>
        </div>
      </div>
    </>
  );
}
