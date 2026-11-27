export type HowItWorksService = "ecl" | "leases";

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
};

export const howItWorksToggle: { id: HowItWorksService; label: string }[] = [
  { id: "ecl", label: "ECL" },
  { id: "leases", label: "Leases" },
];

export type HowItWorksContent = typeof howItWorksContent;
