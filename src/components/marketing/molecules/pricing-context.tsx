"use client";

import { type BillingPeriod, type PricingPlan } from "@/content/pages/pricing";
import { createContext, useContext, useState, type ReactNode } from "react";

/** Flat slider tiers across all plans (Trial 0, Single 1 to 3, Dual 4 to 6, Enterprise 7). */
export function flatTiers(plans: PricingPlan[]) {
  return plans.flatMap((plan, planIndex) =>
    plan.payoutTiers.map((_, index) => ({ planIndex, index })),
  );
}

/** Payout value shown for a plan at a given tier index of that plan. */
export function tierValue(
  plan: PricingPlan,
  index: number,
  period: BillingPeriod,
) {
  return period === "yearly"
    ? (plan.yearlyPayoutTiers?.[index] ?? plan.payoutTiers[index] * 12)
    : plan.payoutTiers[index];
}

export const formatUsd = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
  }).format(n);

/** Overflow amounts past the last tier are stored yearly; monthly shows /12 rounded to 3 significant digits. */
export const monthlyOverflow = (n: number) => {
  if (n === Infinity) return n;
  const m = n / 12;
  const step = 10 ** (Math.floor(Math.log10(m)) - 2);
  return Math.round(m / step) * step;
};

type PricingState = {
  period: BillingPeriod;
  setPeriod: (p: BillingPeriod) => void;
  /** Slider position (global tier index; positions past the last tier stay on it). */
  position: number;
  /** Yearly payout amount dragged past the last tier (0 = none, Infinity = unlimited). */
  overflow: number;
  setPosition: (p: number, overflow?: number) => void;
};

const PricingContext = createContext<PricingState>({
  period: "monthly",
  setPeriod: () => {},
  position: 7,
  overflow: 0,
  setPosition: () => {},
});

export const usePricing = () => useContext(PricingContext);

/** Shares billing period + payout slider position between the plans grid and the comparison table. */
export function PricingProvider({
  children,
  initialPosition = 7,
}: {
  children: ReactNode;
  initialPosition?: number;
}) {
  const [period, setPeriod] = useState<BillingPeriod>("monthly");
  const [{ position, overflow }, setState] = useState({
    position: initialPosition,
    overflow: 0,
  });
  const setPosition = (p: number, o = 0) =>
    setState({ position: p, overflow: o });
  return (
    <PricingContext.Provider
      value={{ period, setPeriod, position, overflow, setPosition }}
    >
      {children}
    </PricingContext.Provider>
  );
}
