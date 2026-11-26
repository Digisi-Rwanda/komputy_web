"use client";

import {
  flatTiers,
  usePricing,
} from "@/components/marketing/molecules/pricing-context";
import {
  pricingComparison,
  pricingPlans,
  type ComparisonCell,
  type PricingPlan,
} from "@/content/pages/pricing";
import { cn } from "@/lib/utils";
import { motion } from "motion/react";
import { useEffect, useState, type CSSProperties } from "react";

const slide =
  "grid grid-cols-[repeat(var(--cols),minmax(0,1fr))] text-sm text-neutral-800 [&_strong]:font-medium max-lg:w-[calc(var(--cols)*100cqw+(var(--cols)-1)*32px)] max-lg:translate-x-[calc(-1*var(--index)*(100cqw+32px))] max-lg:gap-x-8 max-lg:transition-transform";

const Chevron = ({
  points,
  className,
}: {
  points: string;
  className: string;
}) => (
  <svg
    height="18"
    width="18"
    viewBox="0 0 18 18"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <g fill="currentColor">
      <polyline
        fill="none"
        points={points}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
    </g>
  </svg>
);

function Cell({ cell }: { cell: ComparisonCell }) {
  const content = cell.text.map((seg, i) =>
    seg.strong ? <strong key={i}>{seg.text}</strong> : seg.text,
  );
  return (
    <td
      className={cn(
        "flex items-center gap-2 border-b border-grid-border bg-white px-5 py-4",
        cell.included === false && "text-neutral-300",
      )}
    >
      {cell.included === false ? (
        <span className="w-3">•</span>
      ) : (
        <Chevron
          points="2.75 9.25 6.75 14.25 15.25 3.75"
          className="size-3 text-neutral-500"
        />
      )}
      {cell.href ? (
        <a
          href={cell.href}
          className="cursor-help underline decoration-dotted underline-offset-2"
        >
          {content}
        </a>
      ) : (
        <span>{content}</span>
      )}
    </td>
  );
}

type Props = { content?: typeof pricingComparison; plans?: PricingPlan[] };

/** "Compare plans" table: sticky plan header + collapsible feature categories (one plan per slide on mobile). */
export function PricingComparison({
  content = pricingComparison,
  plans = pricingPlans,
}: Props) {
  const { period, position, setPosition } = usePricing();
  const tiers = flatTiers(plans);
  const focused = tiers[Math.min(position, tiers.length - 1)].planIndex;
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  // Like the site: server HTML renders every category open, then the off-product one collapses.
  useEffect(() => {
    setClosed(
      Object.fromEntries(content.defaultClosed.map((t) => [t, true])),
    );
  }, [content.defaultClosed]);
  const vars = { "--index": focused, "--cols": plans.length } as CSSProperties;
  const goPlan = (i: number) =>
    setPosition(tiers.findIndex((t) => t.planIndex === i));

  return (
    <div className="grid-section relative overflow-clip border-y border-grid-border px-4 [.grid-section_~_&]:border-t-0">
      <div className="relative z-0 mx-auto max-w-grid-width border-x border-grid-border">
        <div className="pt-14">
          <h2 className="text-center font-display text-3xl font-medium sm:text-4xl">
            {content.title}
          </h2>
          <div className="sticky top-[55px] z-10 mt-10">
            <div className="border-b border-grid-border px-px">
              <div className="relative overflow-x-hidden from-grid-border [container-type:inline-size] lg:bg-gradient-to-t">
                <div
                  className={cn("relative gap-px overflow-hidden", slide)}
                  style={vars}
                >
                  {plans.map((plan, i) => (
                    <div
                      key={plan.name}
                      className={cn(
                        "relative top-0 flex h-full flex-col gap-6 bg-white p-5",
                        i !== focused && "max-lg:opacity-0",
                      )}
                    >
                      <div>
                        <div className="flex h-6 items-center gap-2">
                          <h3 className="text-base font-semibold leading-none text-neutral-800">
                            {plan.name}
                          </h3>
                          {plan.popular && (
                            <div className="w-fit whitespace-nowrap rounded-full bg-violet-200 px-2 py-1.5 text-center text-[0.5rem] font-semibold uppercase leading-none text-violet-900">
                              Most popular
                            </div>
                          )}
                        </div>
                        <div className="relative mt-0.5 flex items-center gap-1">
                          <span className="-mb-px text-sm font-medium tabular-nums leading-none text-neutral-700">
                            {plan.price[period]}
                          </span>
                          {plan.unit && (
                            <span className="text-sm font-medium text-neutral-400">
                              {plan.unit}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <button
                          type="button"
                          disabled={i === 0}
                          onClick={() => goPlan(i - 1)}
                          className="h-full w-fit rounded-lg bg-neutral-100 px-2.5 transition-colors duration-75 hover:bg-neutral-200/80 enabled:active:bg-neutral-200 disabled:opacity-30 lg:hidden"
                        >
                          <Chevron
                            points="11.5 15.25 5.25 9 11.5 2.75"
                            className="size-4 text-neutral-800"
                          />
                        </button>
                        <a
                          className={cn(
                            "flex h-8 w-full items-center justify-center rounded-lg border text-center text-sm font-medium ring-neutral-200 transition-all duration-200 ease-in-out hover:ring-4",
                            plan.cta.primary
                              ? "border-transparent bg-black text-white hover:bg-black hover:ring-neutral-200"
                              : "border-neutral-200 bg-white text-neutral-800 hover:bg-neutral-50 hover:ring-neutral-100",
                          )}
                          href={plan.cta.href}
                        >
                          {plan.cta.label}
                        </a>
                        <button
                          type="button"
                          disabled={i === plans.length - 1}
                          onClick={() => goPlan(i + 1)}
                          className="h-full w-fit rounded-lg bg-neutral-100 px-2.5 transition-colors duration-75 hover:bg-neutral-200/80 active:bg-neutral-200 disabled:opacity-30 lg:hidden"
                        >
                          <Chevron
                            points="6.5 2.75 12.75 9 6.5 15.25"
                            className="size-4 text-neutral-800"
                          />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="pointer-events-none absolute inset-x-0 top-full ml-px h-8 bg-gradient-to-b from-white" />
          </div>
          <div className="flex flex-col">
            {content.categories.map((cat) => {
              const open = !closed[cat.title];
              return (
                <div
                  key={cat.title}
                  className="w-full overflow-x-hidden [container-type:inline-size]"
                >
                  <div className="flex items-center justify-between border-b border-grid-border">
                    <button
                      className="group flex grow items-center gap-2 px-5 pb-4 pt-6"
                      aria-expanded={open}
                      onClick={() =>
                        setClosed((c) => ({ ...c, [cat.title]: open }))
                      }
                    >
                      <Chevron
                        points="6.5 2.75 12.75 9 6.5 15.25"
                        className={cn(
                          "size-3 text-neutral-400 transition-[transform,color] group-hover:text-neutral-500 [&_*]:stroke-2",
                          open && "rotate-90",
                        )}
                      />
                      <h3 className="text-base font-medium text-black">
                        {cat.title}
                      </h3>
                    </button>
                  </div>
                  <motion.div
                    initial={false}
                    animate={{ height: open ? "auto" : 0 }}
                    className={cn(
                      "overflow-clip transition-opacity",
                      !open && "opacity-0",
                    )}
                    inert={!open}
                  >
                    <table
                      className={cn("overflow-hidden", slide)}
                      style={vars}
                    >
                      <thead className="sr-only">
                        <tr>
                          {plans.map((p) => (
                            <th key={p.name}>{p.name}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="contents">
                        {cat.rows.map((row, r) => (
                          <tr
                            key={r}
                            className="contents bg-white [&:last-of-type_td]:border-b-0"
                          >
                            {row.map((cell, c) => (
                              <Cell key={c} cell={cell} />
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
