export const partnersFeature = {
  eyebrow: "Lease Accounting · IFRS 16",
  title: "Month end close without the spreadsheet.",
  description:
    "Capture leases, calculate schedules, approve with maker and checker and post balanced journals, every change versioned.",
  cta: { text: "See the Leases workflow", href: "/services/leases" },
  demo: {
    label: "Play demo",
    title: "2 minute tour",
    // shortcut: placeholder poster, replace with the recorded product tour before launch
    caption: "The recorded walkthrough of a lease close is on its way.",
  },
  features: [
    {
      icon: "close",
      name: "Close checklist with period lock",
      description: "Five steps from start to lock, with owners on each step and journals that balance before you close.",
    },
    {
      icon: "register",
      name: "Register and modifications",
      description: "Saved views across the lease register, and an impact preview before any modification is approved.",
    },
    {
      icon: "rollforward",
      name: "Roll forwards and maturity",
      description: "Opening to closing liability in one view, with maturity analysis ready for the disclosure note.",
    },
  ] as const,
  close: [
    { label: "Start", meta: "", done: true },
    { label: "Review issues", meta: "0 open", done: true },
    { label: "Generate journals", meta: "42 lines balanced", done: true },
    { label: "Confirm payments", meta: "18 / 21", done: false },
    { label: "Review & lock", meta: "", done: false },
  ],
  // shortcut: placeholder register rows, replace with real sample data before launch
  register: {
    view: "Saved view · Branch offices",
    rows: [
      { id: "L-0142", asset: "Kigali branch office", liability: "1.24M", status: "Active" },
      { id: "L-0157", asset: "Nairobi warehouse", liability: "0.86M", status: "Modified" },
      { id: "L-0163", asset: "Fleet vehicles (12)", liability: "0.41M", status: "Active" },
      { id: "L-0171", asset: "Kampala data room", liability: "0.33M", status: "Draft" },
    ],
    impact: { label: "Modification impact", before: "0.79M", after: "0.86M", delta: "+0.07M" },
  },
  // Values in millions; Closing = sum of the rest.
  rollForward: [
    ["Opening", 8.42],
    ["Additions", 1.1],
    ["Interest", 0.39],
    ["Payments", -1.62],
    ["Modifications", 0.07],
    ["Closing", 8.36],
  ] as [string, number][],
};

export type PartnersFeatureContent = typeof partnersFeature;
