/**
 * Customer story content. `html` strings are trusted, hand-written markup rendered with
 * dangerouslySetInnerHTML inside the prose article; never put user input here.
 */
export type StoryStat = { value: string; label: string };
export type StoryPerson = { name: string; role: string };
export type StoryQuote = { html: string; name: string; role: string; company: string };
export type StoryBlock =
  | { type: "html"; html: string }
  | { type: "heading"; level: 2 | 3; id: string; html: string }
  | { type: "quote"; quotes: StoryQuote[] };
export type StoryService = "ecl" | "leases";

export type CustomerStory = {
  slug: string;
  breadcrumb: { label: string; href: string };
  company: string;
  title: string;
  description: string;
  stats: StoryStat[];
  /** Cover panel colour (no photo). */
  cover: { color: string };
  insightsLabel: string;
  people: StoryPerson[];
  blocks: StoryBlock[];
  sidebar: {
    about: string;
    country: string;
    industry: string;
    teamSize: string;
    plan: { label: string; href: string };
    services: StoryService[];
    cta: { href: string; title: string; description: string };
  };
};

const breadcrumb = { label: "All customers", href: "/customers" };
const insightsLabel = "Insights from";
const cta = { href: "/sign-up", title: "Try Komputy free", description: "Start a 14 day trial with sample data." };

// shortcut: placeholder customer stories (institutions, people, figures from the old Komputy copy), replace with real approved case studies before launch
export const customerStories: CustomerStory[] = [
  {
    slug: "kivu-commercial-bank",
    breadcrumb,
    company: "Kivu Commercial Bank",
    title: "Kivu Commercial Bank closes Q3 provisioning in 2 days",
    description:
      "How the credit risk team moved its IFRS 9 expected credit loss run from three weeks of spreadsheet work to a two day, signed off process on Komputy.",
    stats: [
      { value: "2 days", label: "to close Q3 provisioning" },
      { value: "48,000", label: "loans per run" },
      { value: "0", label: "audit follow ups" },
    ],
    cover: { color: "#1d4ed8" },
    insightsLabel,
    people: [
      { name: "Grace Mukamana", role: "Head of Credit Risk" },
      { name: "Eric Uwase", role: "Risk Analyst" },
    ],
    blocks: [
      { type: "heading", level: 2, id: "the-challenge", html: "The challenge" },
      {
        type: "html",
        html: "<p>Every quarter the credit risk team rebuilt its ECL model in a chain of linked workbooks. Loan tapes came from the core banking system, staging was applied by hand, and a single broken reference could hold up the close for days.</p><p>Auditors asked the same questions each quarter: which version of the data was used, who changed the overlays, and how the final provision tied back to the loan book.</p>",
      },
      { type: "heading", level: 2, id: "the-solution", html: "The solution" },
      {
        type: "html",
        html: "<p>The team uploads the loan tape to Komputy, reviews the validation report, and runs the ECL engine. Stages, PD, LGD and EAD are calculated per loan, and every run produces a bundle with inputs, methodology and output workbooks.</p>",
      },
      {
        type: "quote",
        quotes: [
          {
            html: "<p>We closed Q3 provisioning in two days instead of three weeks, and the auditors had nothing to chase.</p>",
            name: "Grace Mukamana",
            role: "Head of Credit Risk",
            company: "Kivu Commercial Bank",
          },
          {
            html: "<p>The validation report caught duplicates we'd carried for a year.</p>",
            name: "Eric Uwase",
            role: "Risk Analyst",
            company: "Kivu Commercial Bank",
          },
        ],
      },
      { type: "heading", level: 2, id: "the-results", html: "The results" },
      {
        type: "html",
        html: "<p>Maker and checker sign off now happens inside Komputy, with the evidence attached. The board pack uses the same numbers the auditors see, and the team spends its time on overlays and commentary instead of fixing formulas.</p>",
      },
    ],
    sidebar: {
      about: "A commercial bank serving retail and SME customers, with a loan book across consumer, mortgage and business lending.",
      country: "Rwanda",
      industry: "Commercial banking",
      teamSize: "6 person credit risk team",
      plan: { label: "Dual", href: "/pricing" },
      services: ["ecl", "leases"],
      cta,
    },
  },
  {
    slug: "northgate-leasing",
    breadcrumb,
    company: "Northgate Leasing",
    title: "Northgate Leasing matches lease journals to the GL first time",
    description:
      "How the finance team replaced a lease register spreadsheet with Komputy and now posts IFRS 16 journals that reconcile on the first try.",
    stats: [
      { value: "1,200", label: "active leases" },
      { value: "First time", label: "GL match each month" },
      { value: "3 entities", label: "on one workspace" },
    ],
    cover: { color: "#0f766e" },
    insightsLabel,
    people: [{ name: "Samuel Okello", role: "Financial Controller" }],
    blocks: [
      { type: "heading", level: 2, id: "the-challenge", html: "The challenge" },
      {
        type: "html",
        html: "<p>Northgate tracked its leases in a register maintained by one person. Modifications, remeasurements and early terminations were handled with manual adjustments, so month end journals rarely agreed with the general ledger without a round of corrections.</p>",
      },
      { type: "heading", level: 2, id: "the-solution", html: "The solution" },
      {
        type: "html",
        html: "<p>Leases are now loaded once into Komputy. Right of use assets, lease liabilities and interest are calculated per contract, and the journal export is ready to post to the ERP for each entity.</p>",
      },
      {
        type: "quote",
        quotes: [
          {
            html: "<p>Lease journals finally match the GL on the first try.</p>",
            name: "Samuel Okello",
            role: "Financial Controller",
            company: "Northgate Leasing",
          },
        ],
      },
      { type: "heading", level: 2, id: "the-results", html: "The results" },
      {
        type: "html",
        html: "<p>Month end lease accounting is a review step rather than a rebuild. The disclosure schedules come from the same calculation, and the audit trail shows who changed each contract and when.</p>",
      },
    ],
    sidebar: {
      about: "An equipment and vehicle leasing company operating across three legal entities.",
      country: "Kenya",
      industry: "Leasing",
      teamSize: "4 person finance team",
      plan: { label: "Single service", href: "/pricing" },
      services: ["leases"],
      cta,
    },
  },
  {
    slug: "lakeshore-microfinance",
    breadcrumb,
    company: "Lakeshore Microfinance",
    title: "Lakeshore Microfinance moves IFRS 9 off spreadsheets",
    description:
      "How a growing microfinance institution replaced its ECL workbook with Komputy and gave its auditors a single, reproducible run per period.",
    stats: [
      { value: "85,000", label: "microloans per run" },
      { value: "1 click", label: "sign off" },
      { value: "Full", label: "audit log export" },
    ],
    cover: { color: "#7c3aed" },
    insightsLabel,
    people: [{ name: "Jean Habimana", role: "Internal Audit" }],
    blocks: [
      { type: "heading", level: 2, id: "the-challenge", html: "The challenge" },
      {
        type: "html",
        html: "<p>Lakeshore's portfolio grew faster than its ECL workbook could handle. Large files slowed to a crawl, and internal audit had no reliable way to confirm which assumptions produced the reported provision.</p>",
      },
      { type: "heading", level: 2, id: "the-solution", html: "The solution" },
      {
        type: "html",
        html: "<p>Komputy runs the full portfolio in one pass. Each run is versioned, the methodology document is generated with it, and internal audit reviews the same bundle the finance team signs off.</p>",
      },
      {
        type: "quote",
        quotes: [
          {
            html: "<p>Sign off is a click, and the evidence is already there.</p>",
            name: "Jean Habimana",
            role: "Internal Audit",
            company: "Lakeshore Microfinance",
          },
        ],
      },
      { type: "heading", level: 2, id: "the-results", html: "The results" },
      {
        type: "html",
        html: "<p>The finance team no longer maintains a spreadsheet model, and every reported number can be traced back to an input file and a named approver.</p>",
      },
    ],
    sidebar: {
      about: "A deposit taking microfinance institution lending to small businesses and households.",
      country: "Uganda",
      industry: "Microfinance",
      teamSize: "3 person finance and risk team",
      plan: { label: "Single service", href: "/pricing" },
      services: ["ecl"],
      cta,
    },
  },
];

export const getCustomerStory = (slug: string) => customerStories.find((s) => s.slug === slug);
