import type { ProductId } from "./footer";

export type FlagCode = "rw" | "ke" | "ug" | "tz" | "us";

export type ProductCard = {
  product: ProductId;
  title: string;
  description: string;
  status: "live" | "soon";
  /** Bento width at lg: 7 or 5 of 12 columns. */
  span: 7 | 5;
  chips: string[];
  outcome?: string;
  cta?: { label: string; href: string };
};

export const productsContent = {
  label: "Products",
  title: "One platform, every standard you report on.",
  description:
    "Start with the module you need. Add the next one to the same workspace when you are ready.",
  pricingLink: { label: "See pricing", href: "/pricing" },
  notify: { label: "Notify me", successText: "You are on the list." },
  sampleNote: "Sample data",
  cards: [
    {
      product: "ecl",
      title: "ECL (IFRS 9)",
      description: "Expected credit loss, signed off with evidence.",
      status: "live",
      span: 7,
      chips: [
        "Staging, PD, LGD and EAD in one run",
        "40+ input checks",
        "Disclosures and ERP journals",
      ],
      outcome: "Quarter end provisioning in days, not weeks.",
      cta: { label: "Start free trial", href: "/sign-up" },
    },
    {
      product: "leases",
      title: "Lease Accounting (IFRS 16)",
      description: "Lease accounting that closes on time.",
      status: "live",
      span: 5,
      chips: ["Schedules per contract", "Maker and checker", "Note 14 out"],
      outcome: "Journals that match the GL first time.",
      cta: { label: "Start free trial", href: "/sign-up" },
    },
    {
      product: "credit-score",
      title: "Credit Risk & Scoring",
      description: "Credit scorecards your risk committee can trust.",
      status: "soon",
      span: 5,
      chips: ["Scorecards", "Grades and limits", "Model monitoring"],
    },
    {
      product: "ifrs17",
      title: "IFRS 17",
      description: "Insurance contracts measured and reported.",
      status: "soon",
      span: 7,
      chips: ["CSM roll forward", "PAA and GMM", "Disclosures"],
    },
  ] satisfies ProductCard[],
};

/** Sample data for the card vignettes; fictional entities, same as the hero dashboard. */
export const productVignettes = {
  ecl: {
    entities: [
      {
        flag: "rw" as FlagCode,
        name: "Kivu Commercial Bank",
        stage: "Stage 1",
      },
      {
        flag: "ke" as FlagCode,
        name: "Lakeshore Microfinance",
        stage: "Stage 2",
      },
      { flag: "ug" as FlagCode, name: "Northgate Credit", stage: "Stage 1" },
    ],
    label: "Group ECL provision",
    amount: 4218560,
    currency: "USD",
    stages: [
      { label: "Stage 1", pct: 62, tone: "bg-brand-500" },
      { label: "Stage 2", pct: 27, tone: "bg-amber-400" },
      { label: "Stage 3", pct: 11, tone: "bg-navy-800" },
    ],
    signedBy: "Signed off by A. Mugabo",
  },
  leases: {
    from: {
      label: "Monthly payment",
      amount: 2450000,
      currency: "RWF",
      flag: "rw" as FlagCode,
    },
    to: {
      label: "Lease liability",
      amount: 1912.4,
      currency: "USD",
      flag: "us" as FlagCode,
    },
    rows: [
      { period: "Jan", interest: "14.20", closing: "1,931.80" },
      { period: "Feb", interest: "14.06", closing: "1,922.10" },
      { period: "Mar", interest: "13.93", closing: "1,912.40" },
    ],
    status: "Journal posted",
  },
  credit: {
    score: 742,
    grade: "Low risk · Grade A",
    applicants: [
      { initials: "KM", label: "Approved" },
      { initials: "JN", label: "Review" },
    ],
  },
  ifrs17: {
    title: "CSM roll forward",
    rows: [
      { label: "Opening", value: "12.4M", h: 70 },
      { label: "New business", value: "+3.1M", h: 88 },
      { label: "Release", value: "-2.6M", h: 54 },
      { label: "Closing", value: "12.9M", h: 74 },
    ],
  },
};

export type ProductsContent = typeof productsContent;
