import type { Product } from "@/components/marketing/molecules/product-icon";

export type OutcomesContent = {
  headline: [string, string];
  /** Text runs; each is followed by a hoverable icon that swaps the floating outcome cards. */
  products: { text: string; product: Product; href: string }[];
  closing: string;
  paragraphs: string[];
};

// Graphics are keyed by the existing Product slots: links = uploads, analytics = checks, partners = time saved.
export const outcomesContent: OutcomesContent = {
  headline: ["Provisioning used to take weeks of spreadsheets. ", "Now it takes three uploads."],
  products: [
    { text: "Komputy takes three uploads instead of weeks of spreadsheets", product: "links", href: "/services/ecl" },
    { text: "runs 7 reconciliation checks on every run", product: "analytics", href: "/security" },
    { text: "and cuts 83% off the time to month end provision", product: "partners", href: "/customers" },
  ],
  closing: "all in one secure workspace.",
  paragraphs: [
    "Komputy validates every row, computes every stage and keeps the evidence your auditors will ask for.",
    "Because a provision should be traceable, not just on time.",
  ],
};
