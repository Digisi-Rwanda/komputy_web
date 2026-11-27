// Public help center (/help): topics and one FAQ, merged from the old landing and product page FAQs.
import type { RichSegment } from "@/content/pages/pricing";

export type HelpTopicId = "start" | "ecl" | "leases" | "account";
export type HelpItem = { topic: HelpTopicId; question: string; answer: RichSegment[] };

const t = (text: string): RichSegment[] => [{ text }];

export const helpCopy = {
  title: "How can we help?",
  description: "Answers for your team, and a person to talk to when you need one.",
  searchLabel: "Search the help center",
  searchPlaceholder: "Search questions, for example templates or SSO",
  faqTitle: "Frequently asked questions",
  empty: "No answers match your search.",
  all: "All topics",
  support: { text: "Still stuck? Email", email: "support@komputy.com", after: "with your workspace name and, for a run or a lease, its code. We reply within one business day." },
};

export const helpTopics: { id: HelpTopicId; icon: string; title: string; body: string }[] = [
  { id: "start", icon: "clock", title: "Getting started", body: "Free trial, services, pricing and exports." },
  { id: "ecl", icon: "ecl", title: "ECL runs", body: "Templates, staging and reproducible IFRS 9 runs." },
  { id: "leases", icon: "leases", title: "Lease accounting", body: "Imports, IFRS 16 scope and journals." },
  { id: "account", icon: "security", title: "Account and security", body: "Data storage, staff access and support." },
];

export const helpFaq: HelpItem[] = [
  { topic: "start", question: "How does the free trial work?", answer: t("Pick a service when you sign up. You get 14 days and 3 ECL runs or 10 leases, with sample data. No card needed. Existing work stays available after the trial.") },
  { topic: "start", question: "Can I add a service later without a new account?", answer: t("Yes. Services are switched on per workspace, so your team, settings and audit history carry over. Ask from Admin, Services and we'll set it up.") },
  { topic: "start", question: "How do you price?", answer: [{ text: "Per service, by contract. There's no card payment in the app. We agree a package with you and switch it on. See the " }, { text: "pricing page", href: "/pricing" }, { text: " for starting points." }] },
  { topic: "start", question: "Can we export everything?", answer: t("Yes. Every run has a bundle with inputs, validation reports, methodology and output workbooks, and the full audit log exports to CSV.") },
  {
    topic: "ecl",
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
  { topic: "ecl", question: "Which file formats do you accept?", answer: t("Excel (.xlsx) workbooks up to 50 MB, with several months in one or more sheets. Macros are rejected.") },
  { topic: "ecl", question: "How are stages determined?", answer: t("In engine v1.3.0 stages come from your input file. Configurable SICR rules are on the methodology roadmap.") },
  { topic: "ecl", question: "Do you support SICR rules and macro scenarios?", answer: t("Stages come from your input file in engine v1.3.0. Configurable SICR rules and forward looking macro scenarios are on the methodology roadmap.") },
  { topic: "ecl", question: "Can we reproduce last year's run?", answer: t("Yes. Each run pins its engine version and input hashes, so a rerun gives the same answer.") },
  { topic: "ecl", question: "Are trial outputs usable?", answer: t("Trial workbooks are watermarked TRIAL. Activate the service to remove the watermark.") },
  { topic: "leases", question: "Can I import leases in bulk?", answer: t("Yes. Upload a spreadsheet (up to 10,000 rows), map columns, fix issues and commit as drafts for approval.") },
  { topic: "leases", question: "Which standards are supported?", answer: t("IFRS 16 for lessees, including short term and low value exemptions, modifications and remeasurements.") },
  { topic: "leases", question: "Can journals post to our ERP?", answer: t("Today you export balanced journals and record the ERP reference. Direct ERP posting is on our roadmap.") },
  { topic: "leases", question: "Is there an API?", answer: t("Not yet publicly. Talk to us if you need one for your integration.") },
  { topic: "account", question: "Where is our data stored and who can see it?", answer: [{ text: "Each workspace is isolated. Data is encrypted in transit and at rest. Komputy staff see counts and metadata only (never your results) unless an administrator approves a time limited support session, which is logged. More on the " }, { text: "security page", href: "/security" }, { text: "." }] },
  { topic: "account", question: "How do I report a security issue?", answer: [{ text: "Write to " }, { text: "security@komputy.com", href: "mailto:security@komputy.com" }, { text: ". We reply within one business day." }] },
];
