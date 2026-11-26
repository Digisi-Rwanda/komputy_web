export type TeaserPlan = { name: string; price: string; unit: string; detail: string; cta: { label: string; href: string }; featured: boolean };

export const pricingTeaser = {
  eyebrow: "Pricing",
  title: "Start with one service. Add the rest when you need them.",
  plans: [
    { name: "Single service", price: "From USD 1,200", unit: "/ month", detail: "ECL or Leases · up to 10 users · email support", cta: { label: "Contact sales", href: "/contact?topic=sales" }, featured: false },
    { name: "Dual", price: "From USD 2,000", unit: "/ month", detail: "ECL + Leases · up to 25 users · onboarding included", cta: { label: "Contact sales", href: "/contact?topic=sales" }, featured: true },
    { name: "Enterprise", price: "Let's talk", unit: "", detail: "All services · SSO · SLA · dedicated manager", cta: { label: "Talk to us", href: "/enterprise" }, featured: false },
  ] satisfies TeaserPlan[] as TeaserPlan[],
  note: "Every plan starts with a free 14 day trial. No card required.",
  link: { label: "See full pricing", href: "/pricing" },
};
