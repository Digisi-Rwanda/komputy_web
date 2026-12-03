import type { Metadata } from "next";
import { CtaDark } from "@/components/marketing/organisms/cta-dark";
import { CustomerProof } from "@/components/marketing/organisms/customer-proof";
import { PricingCompare } from "@/components/marketing/organisms/pricing-compare";
import { PricingFaq } from "@/components/marketing/organisms/pricing-faq";
import { PricingHeroPlans } from "@/components/marketing/organisms/pricing-hero-plans";
import { Testimonials } from "@/components/marketing/organisms/testimonials";
import { MarketingLayout } from "@/components/marketing/templates/marketing-layout";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Komputy plans for IFRS 9 ECL and IFRS 16 lease accounting, priced in Rwandan francs. Start with a free 14 day trial.",
  alternates: { canonical: "/pricing" },
};

// Colour ladder and edges as on home: teal hero (fade) → logos (arc) → compare (sheet) → testimonials (arc) → FAQ (notch) → CTA → footer.
export default function Page() {
  return (
    <MarketingLayout activePath="/pricing">
      <PricingHeroPlans />
      <CustomerProof overlap={false} />
      <PricingCompare />
      <Testimonials />
      <PricingFaq />
      <CtaDark notch="white" />
    </MarketingLayout>
  );
}
