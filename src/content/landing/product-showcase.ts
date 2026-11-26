export type ProductShowcaseTab = {
  id: "ecl" | "leases" | "reporting";
  name: string;
  description: string;
  href: string;
};

export const productShowcaseTabs: ProductShowcaseTab[] = [
  {
    id: "ecl",
    name: "Expected Credit Loss",
    description:
      "Upload PD, LGD and EAD data. Komputy validates every row, computes every stage and reconciles the totals seven ways.",
    href: "/services/ecl",
  },
  {
    id: "leases",
    name: "Lease Accounting",
    description: "Register, calculate, approve and post IFRS 16 leases, with every version kept.",
    href: "/services/leases",
  },
  {
    id: "reporting",
    name: "Reporting",
    description: "Every run produces a reproducible bundle of schedules, disclosures and journals, ready for your auditors.",
    href: "/security",
  },
];

// shortcut: placeholder portfolio figures for the demos, replace with real sample run data before launch
export const showcaseDemoData = {
  eclFiles: ["PD workbook.xlsx", "LGD workbook.xlsx", "EAD workbook.xlsx"],
  eclChecks: [
    "Required columns present",
    "Loan IDs match across files",
    "Stages are 1, 2 or 3",
    "Reporting month consistent",
    "Totals reconcile to the ledger",
  ],
  eclStages: [
    { label: "Stage 1", loans: 41210, ecl: 1284000 },
    { label: "Stage 2", loans: 5630, ecl: 2215000 },
    { label: "Stage 3", loans: 1460, ecl: 4870000 },
  ],
  leaseSteps: ["Import new leases", "Remeasure modifications", "Calculate schedules", "Approve period", "Post journals"],
  leaseRollForward: [
    { label: "Opening", value: 820 },
    { label: "Additions", value: 140 },
    { label: "Interest", value: 46 },
    { label: "Payments", value: -190 },
    { label: "Closing", value: 816 },
  ],
  reportFiles: [
    "ECL summary by stage.xlsx",
    "IFRS 7 disclosure tables.xlsx",
    "Loan level results.csv",
    "Journal entries.csv",
    "Run evidence.pdf",
  ],
};
