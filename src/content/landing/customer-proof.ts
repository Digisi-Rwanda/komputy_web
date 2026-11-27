// shortcut: placeholder institutions, figures and quotes from the old Komputy copy, replace with real approved customers before launch
export const customerProofContent = {
  label: "Customers",
  title: "Trusted by finance and risk teams.",
  logos: [
    "Kivu Commercial Bank",
    "Northgate Leasing",
    "Lakeshore Microfinance",
    "Great Lakes Savings",
    "Highland Credit Union",
    "Savanna Trust Bank",
  ],
  stories: [
    {
      company: "Kivu Commercial Bank",
      figure: "2 days",
      figureLabel: "to close Q3 provisioning",
      quote: "We closed Q3 provisioning in two days instead of three weeks, and the auditors had nothing to chase.",
      name: "Grace Mukamana",
      role: "Head of Credit Risk",
      gradientClassName: "bg-[#1d4ed8]",
    },
    {
      company: "Northgate Leasing",
      figure: "1,200",
      figureLabel: "leases matched to the GL first time",
      quote: "Lease journals finally match the GL on the first try.",
      name: "Samuel Okello",
      role: "Financial Controller",
      gradientClassName: "bg-[#0f766e]",
    },
    {
      company: "Lakeshore Microfinance",
      figure: "85,000",
      figureLabel: "microloans per run, off spreadsheets",
      quote: "Sign off is a click, and the evidence is already there.",
      name: "Jean Habimana",
      role: "Internal Audit",
      gradientClassName: "bg-[#7c3aed]",
    },
  ],
};

export type CustomerProofContent = typeof customerProofContent;
