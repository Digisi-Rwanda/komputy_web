// Service page content (blueprint §6.2). Live services get the full page; coming-soon get the waitlist page (P3).
import type { IconName } from "@/components/atoms/Icon";
import type { ServiceId } from "@/types/domain";

export interface InputFile { name: string; template: string; columns: { name: string; required: boolean; note?: string }[] }
export interface LiveServicePage {
  kind: "live";
  id: ServiceId;
  eyebrow: string;
  title: string;
  sub: string;
  audiences: { icon: IconName; title: string; body: string }[];
  workflow: { title: string; body: string }[];
  inputs: InputFile[];
  outputs: { icon: IconName; title: string; body: string }[];
  controls: { icon: IconName; title: string; body: string }[];
  trial: string[];
  priceFrom: string;
  faq: { q: string; a: string }[];
  cta: { title: string; sub: string };
}
export interface SoonServicePage {
  kind: "soon";
  id: ServiceId;
  icon: IconName;
  title: string;
  sub: string;
  willDo: { icon: IconName; title: string; body: string }[];
}

export const SERVICE_PAGES: Record<ServiceId, LiveServicePage | SoonServicePage> = {
  ecl: {
    kind: "live",
    id: "ecl",
    eyebrow: "IFRS 9",
    title: "Expected credit loss, signed off with evidence.",
    sub: "Upload PD, LGD and EAD data. Komputy validates every row, computes every stage and reconciles the totals seven ways.",
    audiences: [
      { icon: "leases", title: "Banks", body: "Loan books across retail, SME and corporate segments." },
      { icon: "users", title: "Microfinance institutions", body: "High volume portfolios, monthly provisioning." },
      { icon: "ecl", title: "Lenders & leasing firms", body: "Auditable IFRS 9 without a model team." },
    ],
    workflow: [
      { title: "Set up", body: "Segments, collateral types, haircuts and thresholds." },
      { title: "Upload", body: "PD, LGD and EAD workbooks, several months per file." },
      { title: "Validate", body: "40+ checks with plain English fixes and row samples." },
      { title: "Compute", body: "Transition matrices, term structure, LGD, EAD and ECL." },
      { title: "Sign off", body: "A second person approves. The run locks." },
      { title: "Report", body: "Six workbooks, roll forwards and a downloadable bundle." },
    ],
    inputs: [
      { name: "PD workbook", template: "/templates/pd-template.csv", columns: [{ name: "Loan ID", required: true }, { name: "Staging", required: true, note: "1, 2 or 3" }, { name: "Loan Amount", required: true }, { name: "SEGMENT", required: true }, { name: "Reporting Month", required: true, note: "aliases: As At, Period" }] },
      { name: "LGD workbook", template: "/templates/lgd-template.csv", columns: [{ name: "Customer ID", required: true }, { name: "Loan ID", required: true }, { name: "Outstanding Amount", required: true }, { name: "One column per collateral type", required: false, note: "e.g. Property, Cash" }] },
      { name: "EAD workbook", template: "/templates/ead-template.csv", columns: [{ name: "Loan ID", required: true }, { name: "Customer ID", required: true }, { name: "SEGMENT", required: true }, { name: "Reporting Date", required: true }, { name: "First Payment Date", required: true }, { name: "Maturity Date", required: true }, { name: "Stage", required: true }, { name: "Outstanding Amount", required: true }, { name: "EIR", required: true }] },
    ],
    outputs: [
      { icon: "sheet", title: "Loan detail", body: "Every loan with EAD, PD, LGD and ECL." },
      { icon: "sheet", title: "Portfolio summary", body: "Stage and segment totals with coverage." },
      { icon: "sheet", title: "PD calculations", body: "Matrices and term structure per segment." },
      { icon: "check-circle", title: "Reconciliation", body: "Seven checks, tolerance 0.01." },
      { icon: "alert", title: "Exceptions register", body: "Every excluded or capped loan, with a reason." },
      { icon: "download", title: "Run bundle", body: "Inputs, methodology and outputs in one zip." },
    ],
    controls: [
      { icon: "users", title: "Maker and checker", body: "The submitter can't approve their own run." },
      { icon: "key", title: "Reproducible", body: "Engine version and input hashes pinned to every run." },
      { icon: "audit", title: "Full audit trail", body: "Every upload, acceptance and decision, exportable." },
    ],
    trial: ["14 day trial", "3 trial runs", "Up to 5,000 loans per run", "Sample data included"],
    priceFrom: "From USD 1,200 / month",
    faq: [
      { q: "Which file formats do you accept?", a: "Excel (.xlsx) workbooks up to 50 MB, with several months in one or more sheets. Macros are rejected. Templates are on this page." },
      { q: "How are stages determined?", a: "In engine v1.3.0 stages come from your input file. Configurable SICR rules are on the methodology roadmap." },
      { q: "Can we reproduce last year's run?", a: "Yes. Each run pins its engine version and input hashes, so a rerun gives the same answer." },
      { q: "Are trial outputs usable?", a: "Trial workbooks are watermarked TRIAL. Activate the service to remove the watermark." },
    ],
    cta: { title: "Run your next provision on Komputy.", sub: "Free for 14 days. Bring your own data or use ours." },
  },
  leases: {
    kind: "live",
    id: "leases",
    eyebrow: "IFRS 16",
    title: "Lease accounting that closes on time.",
    sub: "Register, calculate, approve and post, with every version kept.",
    audiences: [
      { icon: "leases", title: "Corporates", body: "Manage complex lease portfolios." },
      { icon: "workspaces", title: "Banks with branch networks", body: "Meet regulatory requirements." },
      { icon: "users", title: "Groups with many entities", body: "Get a unified view." },
    ],
    workflow: [
      { title: "Setup", body: "Entity, GL accounts, periods, policies, rates." },
      { title: "Capture", body: "Form or import, with duplicate checks." },
      { title: "Calculate", body: "Live schedule preview, ROU and liability." },
      { title: "Approve", body: "Maker and checker on every lease and event." },
      { title: "Close", body: "Journals, payments and period lock." },
      { title: "Report", body: "Roll forwards, maturity and Note 14." },
    ],
    inputs: [
      { name: "Lease import", template: "/templates/leases-import-template.csv", columns: [{ name: "Lease reference", required: true }, { name: "Lease name", required: true }, { name: "Asset class", required: true }, { name: "Lessor", required: true }, { name: "Currency", required: true }, { name: "Commencement date", required: true }, { name: "End date", required: true }, { name: "Payment amount", required: true }, { name: "Frequency", required: true }, { name: "Timing", required: true, note: "advance or arrears" }, { name: "Discount rate %", required: false, note: "else rate curve" }, { name: "Escalation %, rent free, IDC, incentives", required: false }] },
    ],
    outputs: [
      { icon: "calendar", title: "Schedules", body: "Annual and monthly amortisation per lease." },
      { icon: "journal", title: "Journals", body: "Balanced by entity and currency, ready to post." },
      { icon: "sheet", title: "Liability & ROU roll forwards", body: "Opening to closing with every movement." },
      { icon: "sheet", title: "Maturity analysis", body: "Undiscounted cash flows by bucket." },
      { icon: "file", title: "Disclosures", body: "IFRS 16.53 to 16.58 note pack." },
      { icon: "sheet", title: "Register extract", body: "Saved views to Excel." },
    ],
    controls: [
      { icon: "users", title: "Maker and checker workflows", body: "Setup, leases and journals need a second person." },
      { icon: "clock", title: "Versioned modifications", body: "Every change keeps the previous version." },
      { icon: "lock", title: "Reopen requires a reason", body: "Locked periods reopen only with a logged reason." },
    ],
    trial: ["14 day trial", "10 trial leases", "1 entity", "1 close period"],
    priceFrom: "From USD 1,200 / month",
    faq: [
      { q: "Can I import leases in bulk?", a: "Yes. Upload a spreadsheet (up to 10,000 rows), map columns, fix issues and commit as drafts for approval." },
      { q: "Which standards are supported?", a: "IFRS 16 for lessees, including short term and low value exemptions, modifications and remeasurements." },
      { q: "Can journals post to our ERP?", a: "Today you export balanced journals and record the ERP reference. Direct ERP posting is on our roadmap." },
      { q: "Is there an API?", a: "Not yet publicly. Talk to us if you need one for your integration." },
    ],
    cta: { title: "Close your next month without the spreadsheet.", sub: "Free for 14 days with 10 leases. No card required." },
  },
  "credit-score": {
    kind: "soon", id: "credit-score", icon: "credit-score",
    title: "Credit scorecards your risk committee can trust.",
    sub: "Build, calibrate and deploy credit scorecards to support credit assessment, pricing and portfolio monitoring.",
    willDo: [
      { icon: "layers", title: "Scorecard development", body: "Variable selection, binning and weights of evidence on your own loan history." },
      { icon: "gauge", title: "Calibration and validation", body: "Probability of default calibration with discrimination and stability tests." },
      { icon: "ecl", title: "Portfolio monitoring", body: "Score distributions, drift and overrides tracked over time." },
    ],
  },
  ifrs17: {
    kind: "soon", id: "ifrs17", icon: "ifrs17",
    title: "Insurance contracts under IFRS 17, measured and reported.",
    sub: "Measure, account for and report insurance contracts in compliance with IFRS 17.",
    willDo: [
      { icon: "layers", title: "Grouping and measurement", body: "Portfolios, cohorts and the general, premium allocation and variable fee approaches." },
      { icon: "refresh", title: "CSM roll forward", body: "Contractual service margin movements with a full audit trail." },
      { icon: "file", title: "Disclosure notes", body: "Reconciled figures for your financial statements." },
    ],
  },
};
