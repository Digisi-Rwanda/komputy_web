export type HowItWorksStep = {
  n: number;
  id: "setup" | "check" | "approve" | "report";
  title: string;
  description: string;
};

/** Four steps that hold for every service. */
export const howItWorksContent = {
  label: "How it works",
  title: "From your workbooks to signed off numbers.",
  description:
    "The same four steps for every service. Set up once, then each period is upload, check, approve and report, with evidence at every step.",
  steps: [
    {
      n: 1,
      id: "setup",
      title: "Set up your workspace",
      description:
        "Add your entities, map GL accounts and set your rules once. Every run after that uses them.",
    },
    {
      n: 2,
      id: "check",
      title: "Upload and check",
      description:
        "Drop the workbooks you already keep. Every row is checked and each issue says how to fix it.",
    },
    {
      n: 3,
      id: "approve",
      title: "Compute and approve",
      description:
        "Komputy runs the numbers. A second person reviews and approves, and the run locks.",
    },
    {
      n: 4,
      id: "report",
      title: "Report and export",
      description:
        "Download disclosures, workbooks and ERP journals your auditors can follow back.",
    },
  ] satisfies HowItWorksStep[],
};

/** Sample data for the step screens; fictional, same family as the hero and product cards. */
export const stepVisuals = {
  setup: {
    title: "Workspace",
    chips: ["Kivu Commercial", "Northgate", "Lakeshore"],
    fields: [
      ["Reporting currency", "USD"],
      ["Default after", "90 days"],
    ],
  },
  check: {
    ok: ["IDs unique", "Dates in period", "Amounts valid"],
    warn: ["Row 214: value above 100%", "Cap at 100% or check the source."],
  },
  approve: {
    maker: ["AM", "A. Mugabo", "Prepared"],
    checker: ["JN", "J. Nkusi", "Approved"],
    lock: "Run Q3 2026 locked",
  },
  report: [
    ["Disclosures", "PDF"],
    ["Workbook Q3", "XLSX"],
    ["ERP journals", "CSV"],
  ],
} as const;

export type HowItWorksContent = typeof howItWorksContent;
