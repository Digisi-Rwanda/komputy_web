// TODO real posts: placeholder entries until the team publishes real updates.
export const updateCategories = ["Product", "Methodology", "Regulation", "Company"] as const;
export type UpdateCategory = (typeof updateCategories)[number];

export type UpdateBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "list"; items: string[] };

export type Update = {
  slug: string;
  date: string; // ISO yyyy-mm-dd
  category: UpdateCategory;
  version?: string;
  title: string;
  summary: string;
  tags: string[];
  product?: { label: string; href: string };
  body: UpdateBlock[];
};

const ecl = { label: "ECL · IFRS 9", href: "/products/ecl" };
const leases = { label: "Lease Accounting · IFRS 16", href: "/products/leases" };

export const updates: Update[] = [
  {
    slug: "contract-extraction-for-leases",
    date: "2026-11-28",
    category: "Product",
    version: "v2.8",
    title: "Contract extraction for lease agreements",
    summary: "Upload PDFs or scans and get key terms with the page and quote they came from. Off by default; owners switch it on.",
    tags: ["Leases", "AI"],
    product: leases,
    body: [
      { type: "p", text: "You can now upload a signed lease as a PDF or a scan and Komputy proposes the terms it needs: commencement date, term, payments, escalation and options." },
      { type: "h2", text: "Every term shows where it came from" },
      { type: "p", text: "Each proposed value links to the page and the exact quote it was read from. Nothing reaches the register until a person accepts it, and the acceptance is logged." },
      { type: "list", items: ["Off by default: a workspace owner switches it on.", "Documents stay in your workspace region.", "Rejected suggestions are kept in the audit trail."] },
    ],
  },
  {
    slug: "weighting-forward-looking-scenarios",
    date: "2026-11-14",
    category: "Methodology",
    title: "How we weight forward-looking scenarios",
    summary: "A plain-language note on probability weights, macro paths and what changes when you update them.",
    tags: ["ECL", "IFRS 9"],
    product: ecl,
    body: [
      { type: "p", text: "IFRS 9 asks for an unbiased, probability-weighted estimate. In Komputy that means a base, an upside and a downside path, each with a weight you set and justify." },
      { type: "h2", text: "What moves when you change a weight" },
      { type: "p", text: "Changing a weight re-runs the lifetime PD curves for every segment and records the before and after in the run comparison, so the movement is explained, not just shown." },
    ],
  },
  {
    slug: "bnr-provisioning-guidance-ifrs9",
    date: "2026-11-02",
    category: "Regulation",
    title: "BNR provisioning guidance: what changes for IFRS 9",
    summary: "A summary of the latest central bank guidance and how Komputy handles it today.",
    tags: ["ECL", "Rwanda"],
    product: ecl,
    body: [
      { type: "p", text: "This note summarises the guidance in plain terms. It is not legal or regulatory advice; read the source document for the binding text." },
      { type: "h2", text: "How Komputy handles it" },
      { type: "list", items: ["Prudential and IFRS 9 figures side by side.", "Staging overrides with a required reason.", "A reconciliation report for the regulator pack."] },
    ],
  },
  {
    slug: "compare-any-two-ecl-runs",
    date: "2026-10-21",
    category: "Product",
    version: "v2.7",
    title: "Compare any two ECL runs",
    summary: "Side-by-side runs with a waterfall of what moved the provision, by segment and driver.",
    tags: ["ECL"],
    product: ecl,
    body: [
      { type: "p", text: "Pick any two runs and Komputy lines them up: provision by stage and segment, plus a waterfall that splits the movement into new loans, repayments, stage transfers, model changes and overlays." },
      { type: "p", text: "Export the comparison as a workbook with every formula intact, ready for the audit file." },
    ],
  },
  {
    slug: "lease-modifications-remeasurement",
    date: "2026-10-03",
    category: "Methodology",
    title: "Lease modifications and remeasurement, step by step",
    summary: "When a lease changes mid-term, which rate applies and how the right-of-use asset moves.",
    tags: ["Leases", "IFRS 16"],
    product: leases,
    body: [
      { type: "p", text: "A modification is either a separate lease or a remeasurement of the existing one. Komputy asks the two questions the standard asks and shows the path it took." },
      { type: "list", items: ["Scope increase at stand-alone price: new lease.", "Anything else: remeasure with a revised discount rate.", "Every journal is generated and dated."] },
    ],
  },
  {
    slug: "audit-trail-exports",
    date: "2026-09-18",
    category: "Product",
    version: "v2.6",
    title: "Audit trail exports for every run",
    summary: "Download the full trail of inputs, assumptions, approvals and outputs for a run in one file.",
    tags: ["ECL", "Leases"],
    body: [
      { type: "p", text: "Each run now has an export that bundles the input files, the assumptions in force, who approved what and when, and the outputs. Auditors get one file instead of an email thread." },
    ],
  },
  {
    slug: "komputy-opens-kigali-office",
    date: "2026-09-02",
    category: "Company",
    title: "We moved into Kigali Heights",
    summary: "A bigger room for the team and a place to sit down with customers.",
    tags: ["Company"],
    body: [
      { type: "p", text: "The team now works from Kigali Heights, KG 7 Ave. If you are in town and want to see Komputy on your own data, book a session and come by." },
    ],
  },
  {
    slug: "ifrs-17-waitlist-open",
    date: "2026-08-12",
    category: "Company",
    title: "IFRS 17 waitlist is open",
    summary: "We are building measurement models for insurers next. Join the waitlist to shape the first release.",
    tags: ["IFRS 17"],
    product: { label: "IFRS 17", href: "/products/ifrs17" },
    body: [
      { type: "p", text: "IFRS 17 is next on the roadmap. We are looking for a handful of insurers to work with on the first release; join the waitlist and we will be in touch." },
    ],
  },
];

export const formatDate = (iso: string) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
