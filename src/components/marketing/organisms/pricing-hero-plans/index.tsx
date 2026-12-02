"use client";

import { HeroRibbons } from "@/components/marketing/atoms/hero-ribbons";
import { SiteContainer } from "@/components/marketing/atoms/site-container";
import { SlideUp } from "@/components/marketing/atoms/slide-up";
import {
  pricingHero,
  pricingPlans,
  type BillingPeriod,
  type PricingPlan,
} from "@/content/pages/pricing";
import { formatAmount } from "@/lib/format-amount";
import { cn } from "@/lib/utils";
import { ArrowDown, Check, Tag } from "lucide-react";
import { useState, type KeyboardEvent } from "react";

function PlanCard({
  plan,
  period,
  hero,
}: {
  plan: PricingPlan;
  period: BillingPeriod;
  hero: typeof pricingHero;
}) {
  const dark = !!plan.featured;
  const price = period === "yearly" ? plan.yearly : plan.monthly;
  return (
    <article
      className={cn(
        "relative flex h-full flex-col rounded-[28px] p-[clamp(1.5rem,2vw,2rem)] transition-[transform,box-shadow] duration-300 motion-safe:hover:-translate-y-0.5",
        dark
          ? "bg-navy-900 text-pure-white shadow-[0_30px_60px_-30px_rgba(11,45,77,0.7)] xl:-mt-4 xl:pt-[calc(clamp(1.5rem,2vw,2rem)+1rem)]"
          : "bg-pure-white text-navy-900 shadow-[0_1px_2px_rgba(11,45,77,0.04),0_20px_44px_-28px_rgba(11,45,77,0.35)] ring-1 ring-navy-900/[0.06]",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{plan.name}</h2>
        {dark && (
          <span className="rounded-full bg-brand-400/15 px-3 py-1 text-xs font-semibold text-brand-300 ring-1 ring-inset ring-brand-400/30">
            Most popular
          </span>
        )}
      </div>
      <p
        className={cn(
          "mt-1.5 text-sm",
          dark ? "text-navy-200" : "text-navy-600",
        )}
      >
        {plan.tagline}
      </p>

      {/* price: keyed on the period so it re-enters on switch */}
      <div
        key={period}
        className="mt-7 flex min-h-[4.5rem] flex-col justify-end motion-safe:animate-slide-up-fade [--offset:6px]"
      >
        {price === null ? (
          <p className="flex items-baseline gap-2">
            <span className="font-display whitespace-nowrap text-[clamp(2rem,1.1rem+1.25vw,2.6rem)] font-medium leading-none tracking-tight">
              {plan.priceLabel}
            </span>
            <span
              className={cn(
                "text-sm",
                dark ? "text-navy-200" : "text-navy-500",
              )}
            >
              {plan.priceNote}
            </span>
          </p>
        ) : (
          <>
            <p className="flex items-start gap-1.5">
              <span
                className={cn(
                  "mt-1 text-sm font-semibold",
                  dark ? "text-brand-300" : "text-brand-700",
                )}
              >
                {hero.currency}
              </span>
              <span className="font-display whitespace-nowrap text-[clamp(2rem,1.1rem+1.25vw,2.6rem)] font-medium leading-none tracking-tight tabular-nums">
                {formatAmount(price, "")}
              </span>
            </p>
            <p
              className={cn(
                "mt-2 text-sm",
                dark ? "text-navy-200" : "text-navy-500",
              )}
            >
              {period === "yearly" ? (
                <>
                  {hero.billedYearly}
                  {plan.monthly !== null && (
                    <s className="ml-2 opacity-70">
                      {formatAmount(plan.monthly, "")}
                    </s>
                  )}
                </>
              ) : (
                hero.perMonth
              )}
            </p>
          </>
        )}
      </div>

      <a
        href={plan.cta.href}
        className={cn(
          "mt-7 flex h-12 items-center justify-center rounded-xl text-[15px] font-semibold transition-all",
          dark
            ? "bg-brand-400 text-navy-900 hover:bg-brand-300 hover:ring-4 hover:ring-brand-400/25"
            : plan.id === "single"
              ? "bg-navy-900 text-pure-white hover:bg-navy-800 hover:ring-4 hover:ring-brand-200"
              : "bg-pure-white text-navy-900 ring-1 ring-inset ring-navy-900/15 hover:bg-mint-50",
        )}
      >
        {plan.cta.label}
      </a>

      <div
        className={cn(
          "mt-7 h-px",
          dark ? "bg-pure-white/10" : "bg-navy-900/[0.07]",
        )}
      />
      <p
        className={cn(
          "mt-6 text-sm font-semibold",
          dark ? "text-pure-white" : "text-navy-900",
        )}
      >
        {plan.includesFrom
          ? `Everything in ${plan.includesFrom}, plus:`
          : "What's included:"}
      </p>
      <ul className="mt-4 flex flex-col gap-3">
        {plan.features.map((f) => (
          <li
            key={f}
            className={cn(
              "flex items-start gap-2.5 text-[15px]",
              dark ? "text-navy-100" : "text-navy-700",
            )}
          >
            <span
              className={cn(
                "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full",
                dark
                  ? "bg-brand-400 text-navy-900"
                  : "bg-brand-600 text-pure-white",
              )}
            >
              <Check className="size-3" strokeWidth={3.5} />
            </span>
            {f}
          </li>
        ))}
      </ul>
    </article>
  );
}

/**
 * Pricing hero (mid teal band with the ribbons, title, Monthly / Yearly switch) and the four plan cards, which
 * overlap the band's faded bottom. The popular plan is navy, the page's decision colour (same as the CTA).
 */
export function PricingHeroPlans({
  hero = pricingHero,
  plans = pricingPlans,
}: {
  hero?: typeof pricingHero;
  plans?: PricingPlan[];
}) {
  const [period, setPeriod] = useState<BillingPeriod>("monthly");
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      setPeriod((p) => (p === "monthly" ? "yearly" : "monthly"));
    }
  };
  const yearly = period === "yearly";

  return (
    <div className="relative isolate">
      <section className="relative isolate overflow-hidden bg-mint-400 pb-[clamp(9rem,14vw,13rem)] pt-[clamp(8rem,12vw,11rem)]">
        <HeroRibbons className="absolute bottom-0 right-0 -z-10 h-full w-full opacity-70 [mask-image:linear-gradient(to_bottom,black_55%,transparent),linear-gradient(to_right,transparent_20%,black_60%)] [mask-composite:intersect]" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[260px] bg-gradient-to-b from-mint-250/0 to-mint-250"
        />
        <SiteContainer className="flex flex-col items-center text-center">
          <SlideUp>
            <span className="inline-flex items-center gap-2 rounded-full bg-pure-white px-4 py-1.5 text-sm font-medium text-navy-800 shadow-[0_2px_8px_-4px_rgba(11,45,77,0.18)]">
              <Tag className="size-4 text-brand-600" />
              {hero.label}
            </span>
          </SlideUp>
          <SlideUp delay={80}>
            <h1 className="font-display mx-auto mt-6 max-w-[18ch] text-balance text-[clamp(2.25rem,1.3rem+2.8vw,4.25rem)] font-medium leading-[1.05] tracking-[-0.025em] text-navy-950">
              {hero.title}
            </h1>
          </SlideUp>
          <SlideUp delay={160}>
            <p className="mx-auto mt-5 max-w-[38rem] text-pretty text-[clamp(1rem,0.95rem+0.3vw,1.25rem)] leading-relaxed text-navy-800">
              {hero.subtitle}
            </p>
          </SlideUp>
          <SlideUp delay={240} className="mt-9">
            <div
              role="radiogroup"
              aria-label="Billing period"
              onKeyDown={onKey}
              className="relative grid grid-cols-2 rounded-full bg-pure-white p-1.5 shadow-[0_8px_24px_-14px_rgba(11,45,77,0.35)]"
            >
              <span
                aria-hidden
                className={cn(
                  "absolute inset-y-1.5 left-1.5 w-[calc(50%-0.375rem)] rounded-full bg-navy-900 transition-transform duration-300 ease-out motion-reduce:transition-none",
                  yearly && "translate-x-full",
                )}
              />
              {hero.periods.map((p) => {
                const on = p.value === period;
                return (
                  <button
                    key={p.value}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    tabIndex={on ? 0 : -1}
                    onClick={() => setPeriod(p.value)}
                    className={cn(
                      "relative z-10 flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-sm font-semibold transition-colors duration-300",
                      on
                        ? "text-pure-white"
                        : "text-navy-700 hover:text-navy-900",
                    )}
                  >
                    {p.label}
                    {p.value === "yearly" && (
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[11px] font-semibold transition-colors duration-300",
                          on
                            ? "bg-brand-400 text-navy-900"
                            : "bg-mint-100 text-brand-700",
                        )}
                      >
                        {hero.yearlyBadge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </SlideUp>
        </SiteContainer>
      </section>

      <div className="relative z-10 -mt-[clamp(6rem,10vw,9rem)] bg-[linear-gradient(to_bottom,transparent_clamp(6rem,10vw,9rem),theme(colors.mint.250)_0)]">
        <SiteContainer>
          <ul className="grid grid-cols-1 items-stretch gap-[clamp(1rem,1.5vw,1.5rem)] md:grid-cols-2 xl:grid-cols-4">
            {plans.map((plan, i) => (
              <li key={plan.id} className="h-full">
                <SlideUp delay={300 + i * 80} className="h-full">
                  <PlanCard plan={plan} period={period} hero={hero} />
                </SlideUp>
              </li>
            ))}
          </ul>
          <p className="mt-8 flex flex-col items-center justify-center gap-2 text-center text-sm text-navy-700 sm:flex-row sm:gap-4">
            {hero.footnote}
            <a
              href={hero.compareLink.href}
              className="inline-flex items-center gap-1.5 font-semibold text-brand-800 hover:text-navy-900"
            >
              {hero.compareLink.label}
              <ArrowDown className="size-4" />
            </a>
          </p>
        </SiteContainer>
      </div>
    </div>
  );
}
