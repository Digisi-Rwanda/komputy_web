/** Third parties that process customer data on Komputy's behalf. Shared by /security and /legal/dpa. */
// TODO confirm: provider names, regions and data categories with Legal before launch.
export type Subprocessor = { provider: string; purpose: string; data: string; region: string; optional?: string };

export const subprocessors: Subprocessor[] = [
  { provider: "Cloud hosting provider", purpose: "Application and database hosting", data: "All workspace data", region: "EU" },
  { provider: "Object storage", purpose: "Uploaded files and reports", data: "Files", region: "EU" },
  { provider: "Email delivery provider", purpose: "Transactional emails", data: "Name, email", region: "EU" },
  { provider: "Error monitoring", purpose: "Application errors", data: "Technical logs", region: "EU" },
  { provider: "Anthropic", purpose: "AI contract extraction, if enabled", data: "Uploaded contracts", region: "US", optional: "Only when AI extraction is switched on" },
];

export const subprocessorNotice = "We give 30 days' notice before adding or changing a subprocessor."; // TODO confirm
