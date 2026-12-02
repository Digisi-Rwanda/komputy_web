// Packages, add-ons, comparison and FAQ (blueprint §3.1, §3.3, §6.3).
/**
 * Package prices in RWF (numbers; formatted by the page). `null` = no number shown (free trial, enterprise quote).
 * shortcut: converted from USD at ~1,450 RWF and rounded, excluding VAT; replace with the approved RWF price list.
 */
export interface Plan {
  id: "trial" | "single" | "dual" | "enterprise";
  name: string;
  tagline: string;
  monthly: number | null;
  /** Per month, billed yearly. */
  yearly: number | null;
  /** Shown instead of a number when the price is null. */
  priceLabel?: string;
  priceNote?: string;
  /** "Everything in X, plus:" (null for the first plan). */
  includesFrom: string | null;
  features: string[];
  cta: { label: string; href: string };
  featured?: boolean;
}

export const PLANS: Plan[] = [
  {
    id: "trial",
    name: "Trial",
    tagline: "Try one live service on your own data.",
    monthly: null,
    yearly: null,
    priceLabel: "Free",
    priceNote: "for 14 days",
    includesFrom: null,
    features: ["One live service: ECL or Leases", "3 ECL runs, 5,000 loans per run", "10 leases on 1 entity", "Sample data included", "Maker and checker sign off"],
    cta: { label: "Start free trial", href: "/sign-up" },
  },
  {
    id: "single",
    name: "Single service",
    tagline: "ECL or Leases, at full scale.",
    monthly: 1750000,
    yearly: 1450000,
    includesFrom: "Trial",
    features: ["One live service at contracted scale", "Up to 10 users", "No watermark on outputs", "Email support", "Standard onboarding"],
    cta: { label: "Contact sales", href: "/contact?topic=sales&package=single" },
  },
  {
    id: "dual",
    name: "Dual",
    tagline: "ECL and Leases in one workspace.",
    monthly: 2900000,
    yearly: 2420000,
    includesFrom: "Single",
    features: ["ECL and Leases together", "Up to 25 users", "Priority support", "Onboarding and methodology review"],
    cta: { label: "Contact sales", href: "/contact?topic=sales&package=dual" },
    featured: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    tagline: "All services, your terms.",
    monthly: null,
    yearly: null,
    priceLabel: "Let's talk",
    priceNote: "custom quote",
    includesFrom: "Dual",
    features: ["All services and early access", "SSO and custom roles", "SLA and dedicated manager", "Regional data hosting"],
    cta: { label: "Talk to us", href: "/contact?topic=sales&package=enterprise" },
  },
];

export const ADDONS = [
  { name: "Credit Score Modeling", note: "Coming soon", price: "Per product" },
  { name: "IFRS 17 Insurance Contracts", note: "Coming soon", price: "Per product" },
  { name: "Extra quota", note: "Runs, loans, leases or entities", price: "Per add on" },
];

/** Comparison matrix: true = included, false = not, string = detail. Columns follow PLANS order. */
export const COMPARISON: { group: string; rows: [string, ...(boolean | string)[]][] }[] = [
  { group: "Services", rows: [["Expected Credit Loss (IFRS 9)", "1 of", "1 of", true, true], ["Lease Accounting (IFRS 16)", "1 of", "1 of", true, true], ["Coming soon services", false, false, false, "Early access"]] },
  { group: "Limits", rows: [["Users", "Invited team", "10", "25", "Custom"], ["ECL loans per run", "5,000", "Contracted", "Contracted", "Custom"], ["Active leases", "10", "Contracted", "Contracted", "Custom"], ["Legal entities", "1", "Contracted", "Contracted", "Custom"]] },
  { group: "Controls", rows: [["Maker and checker sign off", true, true, true, true], ["Audit log export", true, true, true, true], ["No watermark outputs", false, true, true, true], ["SSO", false, false, false, true]] },
  { group: "Support", rows: [["Support", "Email", "Email", "Priority", "Dedicated manager"], ["Onboarding", "Self service", "Standard", "Included + methodology review", "Tailored"], ["SLA", false, false, false, true]] },
];

export const PRICING_FAQ = [
  { q: "Why no online checkout?", a: "Every engagement includes onboarding and a methodology review, so we tailor the package to your portfolio and agree it with you. Nothing is charged online." },
  { q: "Can I upgrade my plan later?", a: "Yes. Add a service or more quota at any time, same login, same workspace, history kept." },
  { q: "Is there a setup fee?", a: "Standard onboarding is included in Dual and above. Single service onboarding is quoted with your package." },
  { q: "Do you offer discounts for multi entity groups?", a: "Yes, entities are priced in tiers. Tell us your group structure and we'll quote it." },
  { q: "What happens when the trial ends?", a: "Your data becomes view only and stays available. Request a quote to continue." },
  { q: "Why are prices in Rwandan francs?", a: "We bill from Rwanda, so quotes and invoices are in RWF and exclude VAT. Groups outside Rwanda can ask for USD invoicing." },
];
