export const ctaContent = {
  title: "Run your next provision on Komputy.",
  description: "Free for 14 days. Bring your own data or use ours.",
  primaryCta: { label: "Start free trial", href: "/sign-up" },
  secondaryCta: { label: "Book a demo", href: "/contact?topic=demo" },
  checks: ["Validated inputs before you compute", "Sign off with a full audit trail", "Add Leases to the same workspace anytime"],
};

export type CtaContent = Omit<typeof ctaContent, "checks"> & {
  checks?: string[];
};
