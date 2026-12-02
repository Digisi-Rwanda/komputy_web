export const heroContent = {
  eyebrow: "Financial operations, simplified",
  title: "More time for impact. Less time on complexity.",
  description: "Run IFRS 9 ECL and IFRS 16 leases for every entity in one secure workspace, with evidence your auditors can follow.",
  primaryCta: { label: "Start free trial", href: "/sign-up" },
  secondaryCta: { label: "Book a demo", href: "/contact?topic=demo" },
  // shortcut: placeholder group entities, replace with real customer data before launch
  panel: {
    title: "Group workspace",
    caption: "Q3 2026 close",
    rows: [
      { initials: "KC", label: "Kivu Commercial Bank", detail: "ECL run signed off", badge: "Approved" },
      { initials: "NL", label: "Northgate Leasing", detail: "Lease journals posted", badge: "Approved" },
      { initials: "LM", label: "Lakeshore Microfinance", detail: "Awaiting checker", badge: "In review" },
      { initials: "KI", label: "Kivu Insurance", detail: "IFRS 17 early access", badge: "Preview" },
    ],
    nav: ["Dashboard", "ECL", "Leases", "Reports", "Settings"],
    kpis: [
      { label: "ECL provision", value: "USD 4.2M", delta: "-3.1% vs Q2", spark: [6, 5, 6, 4, 5, 3, 4, 3] },
      { label: "Leases on book", value: "1,284", delta: "+46 this quarter", spark: [2, 3, 3, 4, 4, 5, 6, 7] },
      { label: "Runs signed off", value: "12 / 14", delta: "2 awaiting checker", spark: [3, 4, 4, 6, 7, 8, 9, 10] },
    ],
    chartLabel: "Provision by month, USD M",
    chart: [3.6, 3.9, 3.7, 4.1, 4.0, 4.4, 4.3, 4.2],
  },
};

export type HeroContent = typeof heroContent;

/** Quiet trust row inside the hero. */
export const trustItems = [
  { icon: "file", label: "IFRS 9" },
  { icon: "file", label: "IFRS 16" },
  { icon: "security", label: "MFA & ready for SSO" },
  { icon: "layers", label: "Data isolated per workspace" },
  { icon: "refresh", label: "Reproducible runs" },
  { icon: "audit", label: "Audit trail" },
] as const;
