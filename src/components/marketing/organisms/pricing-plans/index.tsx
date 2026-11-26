"use client";

import {
  flatTiers,
  monthlyOverflow,
  tierValue,
  usePricing,
} from "@/components/marketing/molecules/pricing-context";
import { pricingFeatureIcons } from "@/components/marketing/molecules/pricing-feature-icons";
import { Tooltip } from "@/components/ui/tooltip";
import NumberFlow from "@number-flow/react";
import { MotionConfig, motion, useReducedMotion } from "motion/react";
import { PricingTierSlider } from "@/components/marketing/molecules/pricing-tier-slider";
import {
  pricingHero,
  pricingPayoutsTooltip,
  pricingPlans,
  type BillingPeriod,
  type PricingPlan,
} from "@/content/pages/pricing";
import { cn } from "@/lib/utils";
import {
  Fragment,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

const fadeIn =
  "animate-slide-up-fade motion-reduce:animate-fade-in [--offset:10px] [animation-delay:100ms] [animation-duration:1s] [animation-fill-mode:both]";
const reveal =
  "animate-[slide-down-fade_0.5s_cubic-bezier(0.16,1,0.3,1)_calc((var(--index,0)_+_var(--reveal-offset,0))*45ms)_both] [--offset:-8px] motion-reduce:animate-none";
const num1 = { maximumFractionDigits: 1 } as const;
const scales = [
  { size: 1e15, name: "quadrillion" },
  { size: 1e12, name: "trillion" },
  { size: 1e9, name: "billion" },
  { size: 1e6, name: "million" },
];
const scaled = (v: number) => {
  const s = scales.find(({ size }) => v >= size);
  return s ? { value: v / s.size, suffix: ` ${s.name}` } : { value: v, suffix: "" };
};
const infinityPath =
  "M6.907 6.8364C6.1229 6.1881 5.2887 5.75 4.35 5.75C2.6378 5.75 1.25 7.205 1.25 9C1.25 10.795 2.6378 12.25 4.35 12.25C7.9667 12.25 10.0333 5.75 13.65 5.75C15.3622 5.75 16.75 7.205 16.75 9C16.75 10.795 15.3622 12.25 13.65 12.25C12.7113 12.25 11.877 11.8119 11.093 11.1636";
/** Infinity glyph drawn in when runs hit "unlimited". */
function InfinityIcon() {
  const reduced = useReducedMotion();
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-4">
      {reduced ? (
        <path d={infinityPath} />
      ) : (
        <motion.path
          d={infinityPath}
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ pathLength: { duration: 0.7, ease: [0.65, 0, 0.35, 1] }, opacity: { duration: 0.1 } }}
        />
      )}
    </svg>
  );
}
/** Animates its height to fit its content (mobile plan card switching plans). */
function AutoHeight({ className, children }: { className?: string; children: ReactNode }) {
  const inner = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | "auto">("auto");
  useLayoutEffect(() => {
    const el = inner.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setHeight(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className={className}
        initial={false}
        animate={{ height }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <div ref={inner}>{children}</div>
      </motion.div>
    </MotionConfig>
  );
}
const idx = (i: number) => ({ "--index": i }) as CSSProperties;

type Props = { hero?: typeof pricingHero; plans?: PricingPlan[] };

/** Pricing hero (title + monthly/yearly toggle) and the plans grid with payout slider. */
export function PricingPlans({
  hero = pricingHero,
  plans = pricingPlans,
}: Props) {
  const { period, setPeriod, position, overflow, setPosition } = usePricing();
  const tiers = flatTiers(plans);
  const last = tiers.length - 1;
  const current = tiers[Math.min(position, last)];
  const focused = current.planIndex;

  // Lower plans show their top tier, higher plans their first, the focused plan the slider's tier.
  const planTier = (i: number) =>
    i === focused
      ? current.index
      : i < focused
        ? plans[i].payoutTiers.length - 1
        : 0;
  // The last plan's metric follows the overflow amount dragged past the last tier.
  const metricValue = (i: number) => {
    const openEnded = !!plans[i].openEnded;
    if (i === focused && openEnded && overflow > 0)
      return { value: period === "yearly" ? overflow : monthlyOverflow(overflow), openEnded, plus: false };
    return { value: tierValue(plans[i], planTier(i), period), openEnded, plus: openEnded };
  };
  const overflowRange = {
    base: tierValue(plans[plans.length - 1], plans[plans.length - 1].payoutTiers.length - 1, "yearly"),
    cap: period === "yearly" ? 9999 : 11988,
  };
  const valueText = (i: number) => {
    const { value, plus } = metricValue(i);
    const { value: v, suffix } = scaled(value);
    return `${value === Infinity ? "Unlimited" : new Intl.NumberFormat("en-US", num1).format(v) + suffix}${plus ? "+" : ""} ECL runs per ${unit}, ${plans[i].name} plan`;
  };

  // Mobile shows one plan; its slider spans only that plan's tiers.
  const mobileMin = tiers.findIndex((t) => t.planIndex === focused);
  const mobileMax = mobileMin + plans[focused].payoutTiers.length - 1;
  const goPlan = (i: number) =>
    setPosition(tiers.findIndex((t) => t.planIndex === i));

  const header = (i: number, extra?: string, style?: CSSProperties) => {
    const plan = plans[i];
    return (
      <div
        className={cn(
          "flex flex-col gap-1 px-4 pt-4 transition-opacity duration-150",
          extra,
        )}
        style={style}
      >
        <div className="flex items-center gap-2">
          <h3 className="text-base font-medium leading-6 tracking-[-0.02em] text-neutral-800">
            {plan.name}
          </h3>
          {plan.popular && (
            <div className="w-fit whitespace-nowrap rounded-full bg-violet-200 px-1.5 pb-1 pt-[5px] text-center text-[0.5rem] font-semibold uppercase leading-[1.1] text-violet-900">
              Most popular
            </div>
          )}
        </div>
        <div className="flex items-baseline gap-1 font-medium">
          <span className="text-2xl tabular-nums leading-8 tracking-[-0.02em] text-neutral-800">
            {plan.price[period]}
          </span>
          {plan.unit && (
            <span className="text-sm tracking-[-0.02em] text-neutral-900/50">
              {plan.unit}
            </span>
          )}
        </div>
        <p className="max-w-[260px] text-pretty text-xs font-medium tracking-[-0.02em] text-neutral-500">
          {plan.description}
        </p>
      </div>
    );
  };

  const metric = (i: number, extra?: string, style?: CSSProperties) => {
    const plan = plans[i];
    const { value, plus } = metricValue(i);
    const sc = scaled(value);
    const m = { value, plus, scaled: sc.value, suffix: sc.suffix };
    return (
      <div
        className={cn(
          "px-4 transition-opacity duration-150",
          extra,
          "pb-[17px] pt-10",
        )}
        style={style}
      >
        <p className="flex h-5 items-center gap-1 whitespace-nowrap text-sm font-medium tracking-[-0.02em] text-neutral-900">
          {!plan.openEnded && <span className="opacity-50">Up to</span>}
          {m.value === Infinity ? (
            <InfinityIcon />
          ) : (
          <NumberFlow
            value={m.scaled}
            format={num1}
            suffix={m.suffix + (m.plus ? "+" : "") || undefined}
            className="font-semibold tabular-nums leading-none"
          />
          )}
          <Tooltip content={pricingPayoutsTooltip.replace("{unit}", unit)}>
            <span className="cursor-help underline decoration-dotted underline-offset-2 opacity-50">
              ECL runs/{unit}
            </span>
          </Tooltip>
        </p>
      </div>
    );
  };

  const navButton = (dir: -1 | 1, i: number) => (
    <button
      type="button"
      disabled={dir === -1 ? i === 0 : i === plans.length - 1}
      onClick={() => goPlan(i + dir)}
      className="w-fit self-stretch rounded-lg bg-neutral-200/50 px-2.5 transition-colors duration-75 hover:bg-neutral-300/50 enabled:active:bg-neutral-300/50 disabled:opacity-30 lg:hidden"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn(
          "lucide size-5 text-neutral-800",
          dir === -1 ? "lucide-chevron-left" : "lucide-chevron-right",
        )}
      >
        <path d={dir === -1 ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
      </svg>
    </button>
  );

  const body = (i: number, mobile: boolean) => {
    const plan = plans[i];
    const r = mobile ? reveal : undefined;
    return (
      <div className="flex flex-col gap-7 px-3 pb-5 pt-3">
        <div
          className={cn("flex gap-3", r)}
          style={mobile ? idx(3) : undefined}
        >
          {navButton(-1, i)}
          <a className="w-full" href={plan.cta.href}>
            <button
              type="submit"
              className={cn(
                "group flex items-center justify-center gap-2 whitespace-nowrap border px-3 text-sm transition-all",
                i === focused
                  ? "hover:bg-inverted h-9 w-full rounded-[10px] border-black bg-black text-content-inverted hover:ring-4 hover:ring-border-subtle dark:border-white dark:bg-white"
                  : "h-9 w-full rounded-[10px] border-neutral-150 bg-bg-default text-neutral-900 shadow-[0_1px_3px_0_rgba(0,0,0,0.03)] outline-none hover:bg-bg-muted focus-visible:border-border-emphasis data-[state=open]:border-border-emphasis data-[state=open]:ring-4 data-[state=open]:ring-border-subtle",
              )}
            >
              <div className="min-w-0 truncate">{plan.cta.label}</div>
            </button>
          </a>
          {navButton(1, i)}
        </div>
        <div
          className={cn(
            "flex flex-col gap-3 px-2 text-sm transition-opacity duration-150",
            i < focused && "opacity-60",
          )}
          style={
            mobile ? ({ "--reveal-offset": 4 } as CSSProperties) : undefined
          }
        >
          <h4
            className={cn("pb-1 font-semibold text-neutral-800", r)}
            style={idx(0)}
          >
            {plan.featureTitle}
          </h4>
          <div className="relative flex flex-col">
            <ul className="flex flex-col gap-3">
              {plan.features.map((f, n) => (
                <li
                  key={f.text}
                  className={cn("flex items-start gap-2 text-neutral-600", r)}
                  style={idx(n + 1)}
                >
                  {pricingFeatureIcons[f.icon]}
                  {f.tooltip ? (
                    <Tooltip content={f.tooltip}>
                      <p className="cursor-help underline decoration-dotted underline-offset-2">
                        {f.text}
                      </p>
                    </Tooltip>
                  ) : (
                    <p>{f.text}</p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    );
  };

  const unit = period === "yearly" ? "year" : "month";
  const dim = (i: number) => (i < focused ? "opacity-60" : undefined);

  return (
    <>
      <div className="grid-section relative overflow-clip px-4 [.grid-section_~_&_>_div]:border-t-0">
        <div className="relative z-0 mx-auto max-w-grid-width border-b border-grid-border">
          <div className="pointer-events-none absolute inset-0 border-x border-grid-border [mask-image:linear-gradient(transparent,black)]" />
          <div className="relative px-4 pb-8 pt-16 sm:px-8">
            <div className="absolute inset-0 border-x border-grid-border [mask-image:linear-gradient(transparent,black)]" />
            <div className="relative max-w-2xl">
              <h1 className="mt-5 animate-slide-up-fade text-balance text-left font-display text-4xl font-medium text-neutral-900 [--offset:20px] [animation-duration:1s] [animation-fill-mode:both] motion-reduce:animate-fade-in sm:text-5xl sm:leading-[1.15]">
                {hero.title}
              </h1>
              <p className="mt-4 animate-slide-up-fade text-lg text-neutral-600 [--offset:10px] [animation-delay:100ms] [animation-duration:1s] [animation-fill-mode:both] motion-reduce:animate-fade-in sm:text-xl">
                {hero.subtitle}
              </p>
            </div>
            <div
              className={cn(
                "mt-10 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center",
                fadeIn,
              )}
            >
              <div className="relative z-0 inline-flex items-center gap-1 rounded-xl border border-neutral-200 bg-neutral-100 p-0">
                {hero.periods.map(({ value, label }) => {
                  const selected = value === period;
                  return (
                    <button
                      key={value}
                      type="button"
                      data-selected={selected}
                      onClick={() => setPeriod(value as BillingPeriod)}
                      className={cn(
                        "relative flex h-10 items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium normal-case leading-none text-neutral-800 data-[selected=true]:text-neutral-800 data-[selected=false]:hover:bg-neutral-200/30",
                        selected
                          ? "z-10"
                          : "z-[11] transition-colors hover:text-content-subtle",
                      )}
                    >
                      <p>{label}</p>
                      {value === "yearly" && (
                        <span className="max-w-fit whitespace-nowrap rounded-full border border-blue-200 bg-gradient-to-r from-blue-100 via-blue-100/50 to-blue-100 px-2 py-0 text-xs font-medium text-blue-900">
                          {hero.yearlyBadge}
                        </span>
                      )}
                      {selected && (
                        <div className="absolute left-0 top-0 -z-[1] h-full w-full rounded-xl border border-none border-border-subtle bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.02),0_1px_3px_0_rgba(0,0,0,0.08)]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid-section relative overflow-clip px-4 [.grid-section_~_&_>_div]:border-t-0">
        <div className="relative z-0 mx-auto max-w-grid-width border-x border-y border-grid-border">
          <div className={cn("p-2", fadeIn)}>
            <div
              className="hidden overflow-hidden rounded-xl border border-neutral-150 bg-neutral-50 lg:grid lg:grid-cols-[repeat(var(--cols),minmax(0,1fr))]"
              style={{ "--cols": plans.length } as CSSProperties}
            >
              {plans.map((_, i) => <Fragment key={i}>{header(i, dim(i))}</Fragment>)}
              {plans.map((_, i) => <Fragment key={i}>{metric(i, dim(i))}</Fragment>)}
              <PricingTierSlider
                className="col-span-full"
                min={0}
                max={last}
                value={position}
                onChange={setPosition}
                overflow={overflow}
                overflowRange={overflowRange}
                label={`ECL runs per ${unit}`}
                valueText={valueText(focused)}
              />
              {plans.map((_, i) => <Fragment key={i}>{body(i, false)}</Fragment>)}
            </div>

            <AutoHeight className="overflow-hidden rounded-xl border border-neutral-150 bg-neutral-50 lg:hidden">
              <div className="h-max">
                {/* key re-runs the reveal animation when the mobile plan changes */}
                <div key={focused} className="flex flex-col">
                  {header(focused, reveal, idx(0))}
                  {metric(focused, reveal, idx(1))}
                  <PricingTierSlider
                    className={reveal}
                    style={idx(2)}
                    min={mobileMin}
                    max={mobileMax}
                    value={Math.min(position, mobileMax)}
                    onChange={setPosition}
                overflow={overflow}
                    overflowRange={mobileMax === last ? overflowRange : undefined}
                label={`ECL runs per ${unit}`}
                    valueText={valueText(focused)}
                  />
                  {body(focused, true)}
                </div>
              </div>
            </AutoHeight>
          </div>
        </div>
      </div>
    </>
  );
}
