export const heroContent = {
  badge: "IFRS 9 and IFRS 16 live",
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
