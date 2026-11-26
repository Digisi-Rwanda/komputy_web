// Run detail tabs (no "use client": the server page validates the tab against this list).
export const RUN_TABS = [
  ["summary", "Summary"],
  ["results", "Results"],
  ["exceptions", "Exceptions"],
  ["reconciliation", "Reconciliation"],
  ["inputs", "Inputs"],
  ["methodology", "Methodology"],
  ["outputs", "Outputs"],
  ["audit", "Audit"],
] as const;
