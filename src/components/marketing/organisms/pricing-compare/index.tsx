"use client";

import { Eyebrow } from "@/components/marketing/atoms/eyebrow";
import { SectionArc } from "@/components/marketing/atoms/section-arc";
import { SiteContainer } from "@/components/marketing/atoms/site-container";
import { SlideUp } from "@/components/marketing/atoms/slide-up";
import { pricingCompare } from "@/content/pages/pricing";
import { cn } from "@/lib/utils";
import { ArrowRight, Check, Layers3, Minus, Sparkles, Zap } from "lucide-react";
import { useState } from "react";

const addonIcons = [Sparkles, Layers3, Zap];

function Cell({ v }: { v: boolean | string }) {
  if (v === true)
    return (
      <span className="inline-flex size-6 items-center justify-center rounded-full bg-brand-600 text-pure-white">
        <Check className="size-3.5" strokeWidth={3} />
        <span className="sr-only">Included</span>
      </span>
    );
  if (v === false)
    return (
      <span className="inline-flex text-navy-300">
        <Minus className="size-4" />
        <span className="sr-only">Not included</span>
      </span>
    );
  return (
    <span className="text-[15px] font-medium text-navy-800">
      {v === "1 of" ? "Choose one" : v}
    </span>
  );
}

/**
 * Compare plans: opens with the arc over the logo band; one wide table (sticky header row under the nav, popular
 * column tinted). On phones a plan switcher shows the feature column plus one plan, so nothing scrolls sideways.
 * Add-ons follow.
 */
export function PricingCompare({
  content = pricingCompare,
}: {
  content?: typeof pricingCompare;
}) {
  const [mobilePlan, setMobilePlan] = useState(2); // Dual first: the popular plan
  const { plans, groups } = content;

  return (
    <section id="compare" className="relative z-10 scroll-mt-24 bg-white">
      <SectionArc className="absolute inset-x-0 bottom-full h-[clamp(36px,5vw,80px)] text-white" />
      <SiteContainer className="pb-[clamp(5rem,9vw,9rem)] pt-[clamp(2.5rem,5vw,5rem)]">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
          <SlideUp>
            <Eyebrow>{content.label}</Eyebrow>
            <h2 className="font-display mt-4 max-w-[16ch] text-balance text-[clamp(2rem,1.2rem+2.2vw,3.5rem)] font-medium leading-[1.06] tracking-[-0.02em] text-navy-900">
              {content.title}
            </h2>
          </SlideUp>
          <SlideUp delay={120} className="lg:justify-self-end lg:pb-1.5">
            <p className="max-w-[30rem] text-pretty text-[clamp(1rem,0.95rem+0.25vw,1.2rem)] leading-relaxed text-navy-600">
              {content.description}
            </p>
          </SlideUp>
        </div>

        {/* phone plan switcher */}
        <div
          role="tablist"
          aria-label="Plan"
          className="mt-10 grid grid-cols-4 gap-1 rounded-2xl bg-pure-white p-1 ring-1 ring-navy-900/[0.06] md:hidden"
        >
          {plans.map((p, i) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={mobilePlan === i}
              onClick={() => setMobilePlan(i)}
              className={cn(
                "h-10 truncate rounded-xl px-1 text-xs font-semibold transition-colors",
                mobilePlan === i
                  ? "bg-navy-900 text-pure-white"
                  : "text-navy-600",
              )}
            >
              {p.name.replace(" service", "")}
            </button>
          ))}
        </div>

        <SlideUp delay={160} className="mt-4 md:mt-[clamp(2.5rem,4vw,4rem)]">
          <div className="rounded-[28px] bg-pure-white p-2 shadow-[0_1px_2px_rgba(11,45,77,0.04),0_20px_44px_-30px_rgba(11,45,77,0.3)] ring-1 ring-navy-900/[0.06] sm:p-3">
            <table className="w-full border-separate border-spacing-0 text-left">
              <caption className="sr-only">Plan comparison</caption>
              <thead className="sticky top-[5.5rem] z-10">
                <tr>
                  <th
                    scope="col"
                    className="rounded-l-2xl bg-pure-white/95 px-4 py-4 backdrop-blur sm:px-6"
                  >
                    <span className="sr-only">Feature</span>
                  </th>
                  {plans.map((p, i) => (
                    <th
                      key={p.id}
                      scope="col"
                      className={cn(
                        "px-4 py-4 text-center text-[15px] font-semibold backdrop-blur last:rounded-r-2xl",
                        p.featured
                          ? "bg-navy-900 text-pure-white md:rounded-t-2xl"
                          : "bg-pure-white/95 text-navy-900",
                        mobilePlan !== i && "hidden md:table-cell",
                      )}
                    >
                      {p.name}
                    </th>
                  ))}
                </tr>
              </thead>
              {groups.map((g) => (
                <tbody key={g.group}>
                  <tr>
                    <th
                      scope="colgroup"
                      colSpan={plans.length + 1}
                      className="rounded-xl bg-mint-50 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-brand-800 sm:px-6"
                    >
                      {g.group}
                    </th>
                  </tr>
                  {g.rows.map(([label, ...vals]) => (
                    <tr key={label} className="group/row">
                      <th
                        scope="row"
                        className="border-b border-navy-900/[0.05] px-4 py-4 text-[15px] font-medium text-navy-700 group-last/row:border-0 sm:px-6"
                      >
                        {label}
                      </th>
                      {vals.map((v, i) => (
                        <td
                          key={i}
                          className={cn(
                            "border-b border-navy-900/[0.05] px-4 py-4 text-center group-last/row:border-0",
                            plans[i]?.featured && "bg-navy-50",
                            mobilePlan !== i && "hidden md:table-cell",
                          )}
                        >
                          <Cell v={v} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
        </SlideUp>

        {/* add-ons */}
        <div className="mt-[clamp(3rem,5vw,4.5rem)]">
          <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-navy-500">
            {content.addonsTitle}
          </h3>
          <ul className="mt-5 grid gap-[clamp(1rem,1.5vw,1.5rem)] md:grid-cols-3">
            {content.addons.map((a, i) => {
              const Icon = addonIcons[i % addonIcons.length]!;
              return (
                <li
                  key={a.name}
                  className="flex items-start gap-4 rounded-[24px] bg-pure-white p-5 ring-1 ring-navy-900/[0.06] transition-shadow hover:shadow-[0_16px_36px_-24px_rgba(11,45,77,0.35)] sm:p-6"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-mint-100 text-brand-700">
                    <Icon className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-navy-900">{a.name}</p>
                    <p className="mt-1 text-sm text-navy-600">{a.note}</p>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <span className="rounded-full bg-mint-50 px-2.5 py-1 text-xs font-semibold text-navy-700">
                        {a.price}
                      </span>
                      <a
                        href={content.addonCta.href}
                        className="group/link inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800"
                      >
                        {content.addonCta.label}
                        <ArrowRight className="size-4 transition-transform group-hover/link:translate-x-0.5" />
                      </a>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </SiteContainer>
    </section>
  );
}
