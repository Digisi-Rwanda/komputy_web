export const ctaContent = {
  title: "Run your next provision on Komputy.",
  description: "Free for 14 days. Bring your own data or use ours.",
  primaryCta: { label: "Start free trial", href: "/sign-up" },
  secondaryCta: { label: "Book a demo", href: "/contact?topic=demo" },
  checks: ["Validated inputs before you compute", "Sign off with a full audit trail", "Add Leases to the same workspace anytime"],
  price: { label: "From RWF 1,750,000 a month · 14 day free trial", cta: "See pricing", href: "/pricing" },
};

export type CtaContent = Omit<typeof ctaContent, "checks" | "price"> & {
  checks?: string[];
  price?: { label: string; cta: string; href: string };
};
