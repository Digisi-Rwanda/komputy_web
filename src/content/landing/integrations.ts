export type IntegrationTile = {
  top: number;
  left: number;
  /** Text tile label; omitted = empty placeholder tile. */
  label?: string;
  kind?: "sheet" | "erp" | "api";
  soon?: boolean;
};

export const integrationsContent = {
  title: "Your data in, your ledger out",
  description:
    "Upload Excel or CSV templates, compute in Komputy, then export balanced journals in the format your ERP already reads.",
  cta: { text: "See how journals export", href: "/services/leases" },
  tiles: [
    { top: 239, left: 599, label: "Excel", kind: "sheet" },
    { top: 119, left: 659, label: "CSV", kind: "sheet" },
    { top: 359, left: 719, label: "SAP", kind: "erp" },
    { top: 59, left: 779, label: "Oracle", kind: "erp" },
    { top: 179, left: 779, label: "Sage", kind: "erp" },
    { top: 299, left: 839, label: "Dynamics", kind: "erp" },
    { top: 239, left: 899, label: "QuickBooks", kind: "erp" },
    { top: 119, left: 1019, label: "API", kind: "api", soon: true },
    { top: 359, left: 1079, label: "XLSX", kind: "sheet" },
    { top: 119, left: 539 },
    { top: 359, left: 599 },
    { top: 299, left: 659 },
    { top: 119, left: 899 },
    { top: 359, left: 959 },
    { top: 299, left: 1019 },
  ] satisfies IntegrationTile[] as IntegrationTile[],
};
