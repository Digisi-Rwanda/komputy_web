// Route constants read by server pages. Never export these from a "use client" file:
// on the server that import becomes a client reference, not the value (React error #441).
export const TABS = { platformWorkspace: ["summary", "services", "members", "usage", "requests", "support-access", "audit"] } as const;
export const STEP_KEYS = ["basics", "payments", "assessment", "rate", "calculate", "submit"] as const;
export type StepKey = (typeof STEP_KEYS)[number];
export const AUDIT_TABS = { reconciliation: "Reconciliation", inputs: "Inputs", methodology: "Methodology", outputs: "Outputs", audit: "Audit trail" } as const;
