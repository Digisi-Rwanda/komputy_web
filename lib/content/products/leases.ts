import {
  CheckCircle2,
  FileText,
  Globe2,
  Grid3x3,
  RefreshCw,
  BarChart3,
  Upload,
} from "lucide-react";
import type { ProductCopy } from "./types";

// TODO real data: outcome numbers, testimonial and register figures are placeholders from the design.
export const leases: ProductCopy = {
  slug: "leases",
  name: "Lease Accounting · IFRS 16",
  eyebrow: "Lease Accounting · IFRS 16",
  h1: ["Every lease, one register, ", "zero spreadsheets."],
  intro:
    "Right-of-use assets, liabilities, schedules and journals, computed from your contracts and ready to post.",
  trialLabel: "Start leases trial",
  note: "14-day trial · Import your leases in minutes",
  chips: ["Contract extraction", "Journals ready", "Modifications"],
  nav: [
    { id: "overview", label: "Overview" },
    { id: "intake", label: "Get your leases in" },
    { id: "how", label: "How it works" },
    { id: "features", label: "Features" },
    { id: "reports", label: "Reporting" },
    { id: "faq", label: "FAQ" },
  ],
  stats: [
    {
      value: 300,
      label: "Leases onboarded",
      note: "In an afternoon, from one spreadsheet.",
    },
    {
      value: 1,
      suffix: " click",
      label: "Month-end journals",
      note: "Interest, depreciation and payments.",
    },
    {
      value: 100,
      suffix: "%",
      label: "Values linked to the contract",
      note: "Each term shows the page it came from.",
    },
    {
      value: 1,
      suffix: " day",
      label: "Lease close",
      note: "Down from five days of workbooks.",
    },
  ],
  steps: {
    eyebrow: "How it works",
    title: ["From contract to ", "posted journal."],
    intro:
      "Four steps every month. The maths, the schedules and the entries are done for you.",
    items: [
      {
        title: "Add your leases",
        text: "Manually, from contracts or from a spreadsheet. Drafts until reviewed.",
        icon: FileText,
      },
      {
        title: "Review and approve",
        text: "Check extracted terms against the contract, then approve with maker-checker.",
        icon: CheckCircle2,
      },
      {
        title: "Compute",
        text: "Liability, right-of-use asset, interest and depreciation, for the full term.",
        icon: Grid3x3,
      },
      {
        title: "Close and post",
        text: "Month-end journals and disclosure notes, exported to your ERP.",
        icon: Upload,
      },
    ],
  },
  special: {
    eyebrow: "Get your leases in",
    title: ["Three ways in, ", "one register."],
    intro:
      "Type one lease, upload a folder of contracts or import the spreadsheet you already have. Every path ends as a draft for review.",
    download: {
      label: "Download the template (XLSX)",
      href: "/downloads/komputy-lease-template.xlsx",
    }, // TODO real file
  },
  features: {
    title: ["Built for the ", "whole life", " of a lease."],
    intro:
      "Commencement, changes, renewals and early exits, all handled the IFRS 16 way, all on the record.",
    items: [
      {
        title: "Contract review side by side",
        text: "See the contract next to the extracted terms. Jump to the page behind every value before you approve.",
        icon: FileText,
      },
      {
        title: "Modifications and remeasurements",
        text: "Rent changes, extensions and early exits remeasure the liability and keep the history.",
        icon: RefreshCw,
      },
      {
        title: "Maturity analysis",
        text: "Undiscounted cash flows by time band, ready for the IFRS 16 disclosure.",
        icon: BarChart3,
      },
      {
        title: "Multi-entity and multi-currency",
        text: "One register across subsidiaries, each lease in its own currency, reported in yours.",
        icon: Globe2,
      },
    ],
    stat: { value: "0", label: "Values saved without a person confirming" },
  },
  reports: {
    eyebrow: "Month-end reports",
    title: ["Month-end in one click, ", "audit in one pack."],
    intro:
      "Journals, schedules and IFRS 16 disclosures, generated from the register and ready for your ERP and your auditors.",
    items: [
      { title: "Journal entries", formats: ["PDF", "XLSX", "CSV · ERP"] },
      { title: "Lease schedule", formats: ["PDF", "XLSX"] },
      { title: "Maturity analysis", formats: ["PDF", "XLSX"] },
    ],
    audit:
      "Every entry carries the lease, the version and the approver. Auditors can trace it back to the contract page.",
  },
  testimonial: {
    name: "Eric N.",
    role: "CFO",
    org: "Leasing company · Kigali",
    photo: "/images/people/eric.webp",
    quote:
      "We moved 230 leases out of Excel in one afternoon. Month-end journals now take minutes, and every number links back to the contract.",
  },
  faq: {
    who: "finance",
    items: [
      {
        q: "Is AI extraction optional?",
        a: "Yes. It is off until your workspace owner switches it on. You can always enter leases manually or import a spreadsheet instead.",
      },
      {
        q: "Can I edit extracted terms?",
        a: "Always. Extracted values are drafts: you confirm or correct each one against the contract page before the lease is approved.",
      },
      {
        q: "Which file formats can we import?",
        a: "PDF and scanned contracts for extraction; Excel and CSV in any layout for imports. Columns are matched for you and errors shown inline.",
      },
      {
        q: "How are lease modifications handled?",
        a: "Record the change with its effective date; Komputy remeasures the liability, adjusts the right-of-use asset and keeps both versions on file.",
      },
      {
        q: "Can we post journals to our ERP?",
        a: "Export journals as CSV in your chart of accounts, or as Excel and PDF for review. Direct ERP connectors are on the roadmap.",
      },
      {
        q: "Do you support short-term and low-value exemptions?",
        a: "Yes. Flag a lease as exempt and it is expensed straight-line, with the exemption shown in the disclosures.",
      },
    ],
  },
  cta: "Bring your leases in today.",
  next: { label: "ECL · IFRS 9", href: "/products/ecl" },
};
