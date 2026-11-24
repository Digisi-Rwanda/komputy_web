import type { Service } from "@/types/domain";

// Komputy Product Suite v1.0 (Platform Blueprint): IFRS 9 and IFRS 16 are live; the other two are coming soon.
export const SERVICES: Service[] = [
  { id: "ecl", name: "Expected Credit Loss", short: "ECL", standard: "IFRS 9", description: "Model, calculate and report credit losses in compliance with IFRS 9.", live: true },
  { id: "leases", name: "Lease Accounting", short: "Leases", standard: "IFRS 16", description: "Account for leases, measure lease liabilities and right of use assets, and generate compliant reporting under IFRS 16.", live: true },
  { id: "credit-score", name: "Credit Risk & Scoring", short: "Credit score", standard: "Credit Score Modeling", description: "Build, calibrate and deploy credit scorecards to support credit assessment, pricing and portfolio monitoring.", live: false },
  { id: "ifrs17", name: "Insurance Contracts", short: "IFRS 17", standard: "IFRS 17", description: "Measure, account for and report insurance contracts in compliance with IFRS 17.", live: false },
];

export const service = (id: Service["id"]) => SERVICES.find((s) => s.id === id)!;
