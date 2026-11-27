// Content for /pricing. Plans, comparison rows and FAQ come from src/data/pricing.ts.
import { COMPARISON, PLANS, PRICING_FAQ } from "@/data/pricing";

/** Inline rich-text segment: plain, bold, or a link. */
export type RichSegment = { text: string; strong?: boolean; href?: string };

export type BillingPeriod = "monthly" | "yearly";

export const pricingHero = {
  title: "Start with one service. Add the rest when you need them.",
  subtitle: "Every plan starts with a free 14 day trial. No card required.",
  periods: [
    { value: "monthly" as BillingPeriod, label: "Monthly" },
    { value: "yearly" as BillingPeriod, label: "Yearly" },
  ],
  yearlyBadge: "Save about 17%",
};

export type PricingPlan = {
  name: string;
  /** Display price per billing period (text from src/data/pricing.ts). */
  price: Record<BillingPeriod, string>;
  unit: string;
  popular?: boolean;
  description: string;
  cta: { label: string; href: string };
  /** "What's included", one group per COMPARISON group (Services, Limits, Controls, Support). */
  groups: { title: string; items: string[] }[];
};

const signUp = "/sign-up";
const sales = "/contact?topic=sales";
const href: Record<string, string> = { trial: signUp, enterprise: "/enterprise" };

// true = included, false = left out, string = "label: detail".
const item = (label: string, v: boolean | string) =>
  v === true ? label : v === false ? null : `${label}: ${v === "1 of" ? "choose one" : v}`;

export const pricingPlans: PricingPlan[] = PLANS.map((p, col) => ({
  name: p.name,
  price: { monthly: p.price, yearly: p.annualNote ? `From ${p.annualNote.split(" / ")[0]}` : p.price },
  unit: p.unit,
  popular: p.featured,
  description: p.tagline,
  cta: { label: p.cta.label, href: href[p.id] ?? sales },
  groups: COMPARISON.map((g) => ({
    title: g.group,
    items: g.rows.map(([label, ...vals]) => item(label, vals[col])).filter((x): x is string => x !== null),
  })),
}));

export type FaqItem = { question: string; answer: RichSegment[] };

export const pricingFaq = {
  title: "Frequently asked questions",
  items: [
    ...PRICING_FAQ.map((f) => ({ question: f.q, answer: [{ text: f.a }] })),
    {
      question: "I have more questions. How can I get in touch?",
      answer: [{ text: "We're happy to help. Just " }, { text: "send us a message", href: sales }, { text: " and we'll get back to you." }],
    },
  ] as FaqItem[],
};
