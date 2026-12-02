// Content for /pricing. Plans, comparison rows and FAQ come from src/data/pricing.ts.
import { ADDONS, COMPARISON, PLANS, PRICING_FAQ } from "@/data/pricing";

const sales = "/contact?topic=sales";

/** Inline rich-text segment: plain, bold, or a link. */
export type RichSegment = { text: string; strong?: boolean; href?: string };

export type BillingPeriod = "monthly" | "yearly";

export const pricingHero = {
  label: "Pricing",
  title: "Start with one service. Add the rest when you need them.",
  subtitle: "Every plan starts with a free 14 day trial. No card required. Prices in Rwandan francs.",
  periods: [
    { value: "monthly" as BillingPeriod, label: "Monthly" },
    { value: "yearly" as BillingPeriod, label: "Yearly" },
  ],
  yearlyBadge: "2 months free",
  currency: "RWF",
  perMonth: "/ month",
  billedYearly: "per month, billed yearly",
  footnote: "Prices exclude VAT. Billed in RWF; USD invoicing on request.",
  compareLink: { label: "Compare every limit", href: "#compare" },
};

export const pricingPlans = PLANS;
export type PricingPlan = (typeof PLANS)[number];

export const pricingCompare = {
  label: "Compare plans",
  title: "Every limit, side by side.",
  description: "The full detail behind each plan. Limits marked contracted are agreed in your package.",
  plans: PLANS.map((p) => ({ id: p.id, name: p.name, featured: !!p.featured })),
  groups: COMPARISON,
  addonsTitle: "Add-ons",
  addons: ADDONS,
  addonCta: { label: "Ask about it", href: "/contact?topic=sales" },
};

// shortcut: placeholder quotes from fictional institutions, replace with approved customer quotes before launch
export const pricingTestimonials = {
  title: "What finance teams",
  accent: "say.",
  description: "Credit risk, finance and audit teams closing faster with Komputy.",
  items: [
    { quote: "We closed Q3 provisioning in two days instead of three weeks, and the auditors had nothing to chase.", name: "Grace Mukamana", role: "Head of Credit Risk", company: "Kivu Commercial", mark: "peaks" },
    { quote: "Lease journals finally match the GL on the first try. Month end lost a whole day of reconciling.", name: "Samuel Okello", role: "Financial Controller", company: "Northgate Leasing", mark: "gate" },
    { quote: "Sign off is a click, and the evidence is already there when internal audit asks.", name: "Jean Habimana", role: "Internal Audit", company: "Lakeshore Micro", mark: "sun" },
    { quote: "The input checks catch what used to surface in review. We fix rows before we compute, not after.", name: "Aline Uwimana", role: "Risk Analyst", company: "Great Lakes Savings", mark: "waves" },
    { quote: "Three entities, one workspace, one set of rules. Group reporting stopped being a spreadsheet project.", name: "Patrick Nshimiyimana", role: "Group CFO", company: "Highland Credit", mark: "ridge" },
    { quote: "Rerunning last year's numbers gave the same answer to the franc. That settled the audit question.", name: "Diane Mutesi", role: "Finance Manager", company: "Savanna Trust", mark: "acacia" },
  ] as const,
};

export const pricingFaqIntro = {
  label: "FAQ",
  title: "Everything you need to know about pricing.",
  help: "Can't find your answer? Our team replies within one business day.",
  cta: { label: "Talk to our team", href: sales },
};

export type FaqItem = { question: string; answer: RichSegment[] };

export const pricingFaq = {
  title: "Frequently asked questions",
  items: [
    ...PRICING_FAQ.map((f) => ({ question: f.q, answer: [{ text: f.a }] })),
    {
      question: "Where are the data templates?",
      answer: [
        { text: "Download the CSV templates for " },
        { text: "PD", href: "/templates/pd-template.csv" }, { text: ", " },
        { text: "LGD", href: "/templates/lgd-template.csv" }, { text: ", " },
        { text: "EAD", href: "/templates/ead-template.csv" }, { text: " and " },
        { text: "lease imports", href: "/templates/leases-import-template.csv" },
        { text: ". Each one lists the columns the upload needs. The same templates are in the upload wizard in the app." },
      ],
    },
    { question: "Can we reproduce last year's run?", answer: [{ text: "Yes. Each run pins its engine version and input hashes, so a rerun gives the same answer." }] },
    {
      question: "Where is our data stored and who can see it?",
      answer: [
        { text: "Each workspace is isolated. Data is encrypted in transit and at rest. Komputy staff see counts and metadata only (never your results) unless an administrator approves a time limited support session, which is logged. More on the " },
        { text: "security page", href: "/security" },
        { text: "." },
      ],
    },
    {
      question: "I have more questions. How can I get in touch?",
      answer: [{ text: "We're happy to help. Just " }, { text: "send us a message", href: sales }, { text: " and we'll get back to you." }],
    },
  ] as FaqItem[],
};
