// Content for /pricing. Plans, comparison and FAQ come from src/data/pricing.ts; this file adapts them to the dub pricing skeleton.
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

export type PricingPlanFeature = { text: string; icon: string; /** Markdown shown in the hover tooltip. */ tooltip?: string };

export type PricingPlan = {
  name: string;
  /** Display price per billing period (text from src/data/pricing.ts). */
  price: Record<BillingPeriod, string>;
  unit: string;
  popular?: boolean;
  description: string;
  /** ECL runs per month, one per slider tier. */
  payoutTiers: number[];
  /** Yearly overrides of tiers (default: 12x monthly). */
  yearlyPayoutTiers?: number[];
  /** Open-ended tiers render as "X+" without "Up to". */
  openEnded?: boolean;
  cta: { label: string; href: string; primary?: boolean };
  featureTitle: string;
  features: PricingPlanFeature[];
};

const signUp = "/sign-up";
const sales = "/contact?topic=sales";

// shortcut: placeholder ECL run tiers per plan for the slider, replace with real contracted quotas before launch
const tiers: Record<string, Pick<PricingPlan, "payoutTiers" | "yearlyPayoutTiers" | "openEnded">> = {
  trial: { payoutTiers: [3], yearlyPayoutTiers: [3] },
  single: { payoutTiers: [4, 8, 12] },
  dual: { payoutTiers: [16, 24, 36] },
  enterprise: { payoutTiers: [50], openEnded: true },
};
const icons = ["program-bounties", "powerful-real-time-analytics", "audit-logs", "priority-email-support"];

export const pricingPlans: PricingPlan[] = PLANS.map((p) => ({
  name: p.name,
  price: { monthly: p.price, yearly: p.annualNote ? `From ${p.annualNote.split(" / ")[0]}` : p.price },
  unit: p.unit,
  popular: p.featured,
  description: p.tagline,
  ...tiers[p.id],
  cta: { label: p.cta.label, href: p.id === "trial" ? signUp : sales, primary: p.featured },
  featureTitle: "What's included:",
  features: p.features.map((text, i) => ({ text, icon: icons[i % icons.length] })),
}));

export type ComparisonCell = { text: RichSegment[]; href?: string; included?: false };
export type ComparisonCategory = { title: string; rows: ComparisonCell[][] };

const cell = (label: string, v: boolean | string): ComparisonCell =>
  v === true
    ? { text: [{ text: label }] }
    : v === false
      ? { text: [{ text: label }], included: false }
      : { text: [{ text: `${label}: ` }, { text: v === "1 of" ? "choose one" : v, strong: true }] };

export const pricingComparison = {
  title: "Compare plans",
  /** Categories collapsed after mount. */
  defaultClosed: [] as string[],
  categories: COMPARISON.map((g) => ({
    title: g.group,
    rows: g.rows.map(([label, ...vals]) => vals.map((v) => cell(label, v))),
  })) as ComparisonCategory[],
};

export type PricingTestimonial = {
  company: string;
  quote: RichSegment[];
  name: string;
  title: string;
  initials: string;
  story: string;
};

// shortcut: placeholder testimonials from the old Komputy copy, replace with real customer quotes before launch
export const pricingTestimonials: PricingTestimonial[] = [
  {
    company: "Kivu Commercial Bank",
    quote: [
      { text: "We closed Q3 provisioning in " },
      { text: "two days instead of three weeks", strong: true },
      { text: ", and the auditors had nothing to chase." },
    ],
    name: "Grace Mukamana",
    title: "Head of Credit Risk, Kivu Commercial Bank",
    initials: "GM",
    story: "/customers/kivu-commercial-bank",
  },
  {
    company: "Northgate Leasing",
    quote: [
      { text: "Lease journals " },
      { text: "finally match the GL on the first try", strong: true },
      { text: ". Month end is a review now, not a rebuild." },
    ],
    name: "Samuel Okello",
    title: "Financial Controller, Northgate Leasing",
    initials: "SO",
    story: "/customers/northgate-leasing",
  },
];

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

/** Hover tooltip on the "ECL runs/month" label above the slider; `{unit}` is month or year. */
export const pricingPayoutsTooltip =
  "ECL runs you can process each {unit} on this plan. Lease counts and entities are agreed in your package.";
