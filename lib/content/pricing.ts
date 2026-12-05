// Local plan data. GET /api/catalog has nothing published yet; swap when it does.
export type Billing = "monthly" | "yearly";

export const plans = [
  {
    id: "starter",
    name: "Starter",
    who: "One module for one team.",
    price: { monthly: 590, yearly: 490 }, // TODO real pricing (USD / month)
    note: "1 module",
    cta: { label: "Start free trial", href: "/sign-up" },
    features: ["ECL or Lease Accounting", "Up to 5 users", "Unlimited runs", "Maker-checker approval", "Standard reports", "Email support"],
  },
  {
    id: "professional",
    name: "Professional",
    who: "Both live modules, one workspace.",
    price: { monthly: 1070, yearly: 890 }, // TODO real pricing (USD / month)
    note: "All live modules",
    recommended: true,
    cta: { label: "Start free trial", href: "/sign-up" },
    features: ["ECL and Lease Accounting", "Up to 20 users", "Contract extraction", "Run comparison and overlays", "ERP journal export", "Priority support"],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    who: "Groups, many entities, custom needs.",
    price: null,
    note: "Annual contract",
    cta: { label: "Talk to sales", href: "/contact?topic=sales" },
    features: ["Everything in Professional", "Unlimited users and entities", "SSO and custom roles", "Dedicated onboarding", "Uptime SLA", "Early access to new modules"],
  },
] as const;

/** true = included, false = not, string = value. Order matches `plans`. */
export type Cell = boolean | string;
export const comparisonGroups: { group: string; rows: { label: string; cells: [Cell, Cell, Cell] }[] }[] = [
  {
    group: "Products",
    rows: [
      { label: "ECL · IFRS 9", cells: ["Choose one", true, true] },
      { label: "Lease Accounting · IFRS 16", cells: ["Choose one", true, true] },
      { label: "Credit Scoring, IFRS 17", cells: [false, "Early access", "Early access"] },
    ],
  },
  {
    group: "Users & entities",
    rows: [
      { label: "Users", cells: ["5", "20", "Unlimited"] }, // TODO real data
      { label: "Entities", cells: ["1", "3", "Unlimited"] }, // TODO real data
      { label: "Workspaces", cells: ["1", "1", "Unlimited"] },
    ],
  },
  {
    group: "Controls & audit",
    rows: [
      { label: "Maker-checker approval", cells: [true, true, true] },
      { label: "Audit log export", cells: [true, true, true] },
      { label: "Run comparison and overlays", cells: [false, true, true] },
      { label: "ERP journal export", cells: [false, true, true] },
    ],
  },
  {
    group: "Support",
    rows: [
      { label: "Onboarding", cells: ["Guided", "Guided", "Dedicated"] },
      { label: "Support", cells: ["Email", "Priority", "Named manager + SLA"] },
    ],
  },
  {
    group: "Security",
    rows: [
      { label: "MFA and roles", cells: [true, true, true] },
      { label: "SSO and custom roles", cells: [false, false, true] },
      { label: "Uptime SLA", cells: [false, false, true] },
    ],
  },
];

export const faq = [
  { q: "Can we pay in Rwandan francs?", a: "Yes. We invoice in RWF or USD, by bank transfer or card. Yearly plans can be paid in one or four instalments." },
  { q: "Do you send proper invoices?", a: "Yes. Every payment comes with a tax invoice addressed to your institution, ready for your finance team." },
  { q: "What happens when the trial ends?", a: "Nothing is charged automatically. Pick a plan to keep working, or let it lapse and export what you built." },
  { q: "Is onboarding included?", a: "Yes, on every plan. We help you load last quarter’s file and check the first run with you." },
  { q: "Can we change plans or cancel?", a: "Upgrade any time and pay the difference pro rata. Monthly plans cancel at the end of the month; yearly plans at the end of the term." },
  { q: "What if we leave?", a: "Your data stays yours. Export every run, schedule, journal and the audit log in standard formats before you go." },
];

/** Value calculator assumptions, shown to the user verbatim. */
export const calc = {
  reduction: 0.75, // TODO real data: share of manual close work removed
  hoursPerDay: 8,
  costPerHour: 25, // TODO real data: loaded staff cost, USD
};
