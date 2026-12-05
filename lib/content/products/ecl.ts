import {
  Calculator,
  FileCheck2,
  GitCompareArrows,
  ListChecks,
  PieChart,
  ShieldCheck,
  Upload,
  FileBarChart,
} from "lucide-react";
import type { ProductCopy } from "./types";

// TODO real data: outcome numbers, testimonial and run figures are placeholders from the design.
export const ecl: ProductCopy = {
  slug: "ecl",
  name: "ECL · IFRS 9",
  eyebrow: "ECL · IFRS 9",
  h1: ["Expected credit loss, computed and ", "explained."],
  intro:
    "Staging, PD, LGD and EAD, forward-looking scenarios and overlays, in runs your auditors can follow line by line.",
  trialLabel: "Start ECL trial",
  note: "14-day trial · Your portfolio, your models",
  chips: ["Stage 1 · 2 · 3", "PD · LGD · EAD", "3 scenarios"],
  nav: [
    { id: "overview", label: "Overview" },
    { id: "how", label: "How it works" },
    { id: "methodology", label: "Methodology" },
    { id: "features", label: "Features" },
    { id: "reports", label: "Reports" },
    { id: "faq", label: "FAQ" },
  ],
  stats: [
    {
      value: 1,
      suffix: " day",
      label: "Per ECL run",
      note: "Down from four days of spreadsheets.",
    },
    {
      value: 100,
      suffix: "%",
      label: "Loans staged automatically",
      note: "Your SICR rules, applied to every account.",
    },
    {
      value: 3,
      label: "Scenarios, weighted",
      note: "Base, upside and downside in one run.",
    },
    {
      value: 0,
      label: "Unexplained movements",
      note: "Every change has a driver and a reason.",
    },
  ],
  steps: {
    eyebrow: "How it works",
    title: ["Four steps, the same ", "every quarter."],
    intro:
      "From your loan book to a signed-off provision, with every step recorded.",
    items: [
      {
        title: "Upload the loan book",
        text: "Excel or CSV from your core banking system. Columns matched automatically.",
        icon: Upload,
      },
      {
        title: "Validate and map",
        text: "Missing or odd values are flagged before anything runs.",
        icon: ShieldCheck,
      },
      {
        title: "Run the model",
        text: "Staging, PD · LGD · EAD and three scenarios, in minutes.",
        icon: Calculator,
      },
      {
        title: "Review and sign off",
        text: "Overrides with reasons, maker-checker approval, evidence pack.",
        icon: FileCheck2,
      },
    ],
  },
  special: {
    eyebrow: "Methodology",
    title: ["A methodology you can ", "defend", " in front of auditors."],
    intro:
      "Every model choice is documented, configurable and recorded with the run that used it.",
    download: {
      label: "Download methodology (PDF)",
      href: "/downloads/komputy-ecl-methodology.pdf",
    }, // TODO real file
  },
  features: {
    title: ["Everything a ", "quarter-end", " provision needs."],
    intro:
      "Built around how risk teams actually work, from the first upload to the board pack.",
    items: [
      {
        title: "Compare runs",
        text: "Put any two quarters side by side and see what moved the provision, by segment and by driver.",
        icon: GitCompareArrows,
      },
      {
        title: "Overrides with reasons",
        text: "Every manual change carries a reason, an owner and an approver. Nothing is overwritten.",
        icon: ListChecks,
      },
      {
        title: "Portfolio segmentation",
        text: "Segment by product, sector or risk grade, with parameters per segment.",
        icon: PieChart,
      },
      {
        title: "Reports and disclosures",
        text: "IFRS 7 notes, movement tables and staging analysis generated from the run.",
        icon: FileBarChart,
      },
    ],
    stat: { value: "7 drivers", label: "Every movement explained" },
  },
  reports: {
    eyebrow: "Board-ready reports",
    title: ["Board-ready reports, ", "straight from the run."],
    intro:
      "Disclosure notes, movement tables and staging analysis, in PDF and Excel, tied to the run that produced them.",
    items: [
      { title: "IFRS 7 disclosure note", formats: ["PDF", "XLSX"] },
      { title: "ECL movement table", formats: ["PDF", "XLSX"] },
      { title: "Staging analysis", formats: ["PDF", "XLSX"] },
    ],
    audit:
      "Every report carries the run number, approver and timestamp. Auditors can trace any figure back to the loan.",
  },
  testimonial: {
    name: "Aline M.",
    role: "Head of Credit Risk",
    org: "Commercial bank · Rwanda",
    photo: "/images/people/aline.webp",
    quote:
      "Staging used to be a debate every quarter. Now the rules are in Komputy, the overrides have reasons, and the auditors see the same numbers we do.",
  },
  faq: {
    who: "risk",
    items: [
      {
        q: "Can we use our own PD and LGD models?",
        a: "Yes. Upload your own parameters or term structures per segment, or use Komputy's built-in estimates. Either way the choice is recorded with the run.",
      },
      {
        q: "How are overrides and overlays controlled?",
        a: "Every override needs a reason and an owner, and a second person approves it before the run is final. The original value is kept next to the new one in the audit log.",
      },
      {
        q: "What data do we need to start?",
        a: "A loan-level extract with balances, days past due, ratings and collateral. Excel or CSV straight from your core banking system is enough; we map the columns with you.",
      },
      {
        q: "Can we re-run a past quarter?",
        a: "Yes. Every run is versioned with its data, parameters and settings, so you can reproduce it exactly or compare it with a new one.",
      },
      {
        q: "Where is our data stored?",
        a: "In an isolated workspace for your institution, hosted in-region and encrypted at rest and in transit. See the security page for the details.",
      },
    ],
  },
  cta: "Run your first ECL this week.",
  next: { label: "Lease Accounting · IFRS 16", href: "/products/leases" },
};

/** Methodology editorial rows (ECL special section). */
export const methodology = [
  {
    title: "Staging and SICR",
    text: "Stage 1, 2 and 3 using days past due, rating downgrades and your own significant-increase rules.",
    tag: "IFRS 9 · 5.5.3",
  },
  {
    title: "Probability of default",
    text: "12-month and lifetime PD from your history, with term structures by segment.",
    tag: "PD",
  },
  {
    title: "Loss given default",
    text: "Collateral, recoveries and cure rates, with haircuts you control.",
    tag: "LGD",
  },
  {
    title: "Exposure at default",
    text: "Amortisation, prepayments and credit conversion factors for undrawn limits.",
    tag: "EAD",
  },
  {
    title: "Forward-looking scenarios",
    text: "Base, upside and downside macro paths, probability-weighted.",
    tag: "IFRS 9 · 5.5.17",
  },
  {
    title: "Overlays and overrides",
    text: "Management adjustments with a reason, an owner and an approver.",
    tag: "Audit trail",
  },
];
