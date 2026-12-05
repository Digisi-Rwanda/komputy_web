import { BadgeCheck, FileText, LineChart, RefreshCw, Scale, ShieldCheck, Sparkles, Lock, ScrollText, FileStack } from "lucide-react";

// TODO real data: metrics, institutions count and testimonials are placeholders from the design.
export const nav = [
  { label: "Pricing", href: "/pricing" },
  { label: "Security", href: "/security" },
  { label: "About", href: "/about" },
  { label: "Updates", href: "/updates" },
];

export const products = [
  { name: "ECL · IFRS 9", short: "ECL", text: "Expected credit loss, computed and explained.", detail: "Staging, PD · LGD · EAD, scenarios and overlays.", status: "live", icon: LineChart, href: "/products/ecl", slug: "ecl", service: "ecl" },
  { name: "Lease Accounting · IFRS 16", short: "Leases", text: "Every lease, one register.", detail: "Contracts in, schedules and journals out.", status: "live", icon: FileText, href: "/products/leases", slug: "leases", service: "leases" },
  { name: "Credit Scoring", short: "Scoring", text: "Scores you can explain.", detail: "Transparent scorecards built on your own book.", status: "soon", icon: Sparkles, href: "/products/credit-scoring", slug: "credit-scoring", service: "credit-score" },
  { name: "IFRS 17", short: "IFRS 17", text: "Insurance contracts, measured.", detail: "Measurement models for insurers, same audit trail.", status: "soon", icon: Scale, href: "/products/ifrs17", slug: "ifrs17", service: "ifrs17" },
] as const;

export const trust = [
  { chip: "In-region", text: "data hosting" },
  { chip: "Maker-checker", text: "sign-off on every run" },
  { chip: "Built in Kigali", text: "by IFRS practitioners" },
];

export const problems = [
  { icon: RefreshCw, title: "Automated runs", text: "Models run the same way every quarter." },
  { icon: ShieldCheck, title: "Traceable numbers", text: "Every figure links back to its source." },
  { icon: FileText, title: "Audit-ready evidence", text: "Export the full pack in one click." },
];

export const steps = [
  { n: "01", title: "Upload", text: "Loan book, leases or contracts. Excel, CSV or PDF.", icon: FileStack },
  { n: "02", title: "Compute", text: "Models run, checks pass, every step logged.", icon: BadgeCheck },
  { n: "03", title: "Review and sign off", text: "Maker-checker approval, then reports and journals.", icon: ScrollText },
];

export const proofStats = [
  { value: 40, suffix: "+", title: "Institutions", text: "Banks, MFIs and leasing teams across the region." },
  { value: 1200, suffix: "", title: "Runs signed off", text: "Every one versioned and reproducible." },
  { value: 0, suffix: "", title: "Audit restatements", text: "On numbers produced in Komputy." },
];

export const comparison = [
  "Every figure traced to its source",
  "Maker-checker approval on every run",
  "Versioned runs you can compare",
  "IFRS 9 staging and scenarios built in",
  "IFRS 16 schedules and journals generated",
  "Full audit log, exportable",
];

export const testimonials = [
  {
    name: "Aline M.",
    role: "Head of Credit Risk",
    org: "Commercial bank · Rwanda",
    photo: "/images/people/aline.webp",
    quote: "Our quarter-end ECL used to take two weeks of spreadsheets. With Komputy it takes two days, and the auditors read the evidence pack instead of asking us for it.",
  },
  {
    name: "Eric N.",
    role: "CFO",
    org: "Leasing company · Kigali",
    photo: "/images/people/eric.webp",
    quote: "IFRS 16 was a folder of workbooks nobody wanted to touch. Now every lease has one schedule, and the journals post themselves at month-end.",
  },
];

export const security = [
  { icon: Lock, title: "Encrypted", text: "TLS 1.3 in transit · AES-256 at rest" },
  { icon: ShieldCheck, title: "Isolated", text: "One workspace per institution" },
  { icon: FileText, title: "Logged", text: "Every action, exportable" },
];

export const footer = [
  { title: "Products", links: [["ECL (IFRS 9)", "/products/ecl"], ["Lease Accounting", "/products/leases"], ["Credit Scoring", "/products/credit-scoring"], ["IFRS 17", "/products/ifrs17"], ["Pricing", "/pricing"]] },
  { title: "Company", links: [["About", "/about"], ["Contact", "/contact"], ["Updates", "/updates"], ["Careers", "/about#careers"]] },
  { title: "Trust", links: [["Security", "/security"], ["Status", "https://status.komputy.com"], ["DPA", "/legal/dpa"]] },
  { title: "Legal", links: [["Terms", "/legal/terms"], ["Privacy", "/legal/privacy"], ["Cookies", "/legal/cookies"]] },
] as const;

/** Primary and secondary CTA targets, used everywhere (SITE_STRUCTURE §4.3). */
export const cta = {
  trial: (product?: string) => (product ? `/sign-up?product=${product}` : "/sign-up"),
  demo: "/contact?topic=demo",
  signIn: "/sign-in",
};
