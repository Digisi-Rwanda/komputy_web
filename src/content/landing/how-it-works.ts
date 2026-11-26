export type HowItWorksService = "ecl" | "leases";
export type ValidationStatus = "passed" | "warning" | "error";

// shortcut: placeholder validation report figures, replace with a real sample run before launch
export const howItWorksContent = {
  label: "How it works",
  title: "Same six steps, every service.",
  steps: [
    { n: 1, title: "Set up", ecl: "Segments, collateral types, thresholds.", leases: "Entity, GL accounts, periods, rate curves." },
    { n: 2, title: "Upload", ecl: "PD, LGD and EAD workbooks.", leases: "Leases one by one or a spreadsheet." },
    { n: 3, title: "Validate", ecl: "40+ checks with plain English fixes.", leases: "Dates, payments and duplicates checked." },
    { n: 4, title: "Compute", ecl: "Stages, PD curves, LGD, EAD, ECL.", leases: "Schedules, ROU and liability." },
    { n: 5, title: "Sign off", ecl: "A second person approves. Runs lock.", leases: "Maker and checker on every lease and journal." },
    { n: 6, title: "Report", ecl: "Workbooks, disclosures, exports.", leases: "Roll forwards, maturity, Note 14." },
  ],
  reports: {
    ecl: {
      title: "Validation report",
      counts: { passed: 18, warning: 2, error: 1 },
      rows: [
        { code: "PD-01", text: "Required columns present", status: "passed" as const, note: "Passed" },
        { code: "PD-03", text: "Loans missing next month staging", status: "warning" as const, note: "Warning · 312 rows" },
        { code: "EC-12", text: "Duplicate Loan IDs within a month", status: "error" as const, note: "Error · 7 rows" },
        { code: "PD-05", text: "Minimum transitions", status: "passed" as const, note: "Passed" },
      ],
      action: "Fix 1 error to continue",
    },
    leases: {
      title: "Import validation",
      counts: { passed: 41, warning: 4, error: 3 },
      rows: [
        { code: "LS-01", text: "Required lease fields present", status: "passed" as const, note: "Passed" },
        { code: "LS-07", text: "End date before commencement", status: "error" as const, note: "Error · 1 row" },
        { code: "LS-11", text: "Unknown counterparty: create or map", status: "warning" as const, note: "Warning · 2 rows" },
        { code: "LS-14", text: "Duplicate of LSE 0076", status: "error" as const, note: "Error · 1 row" },
      ],
      action: "Fix 3 errors to commit",
    },
  },
};

export const howItWorksToggle: { id: HowItWorksService; label: string }[] = [
  { id: "ecl", label: "ECL" },
  { id: "leases", label: "Leases" },
];

export type HowItWorksContent = typeof howItWorksContent;
