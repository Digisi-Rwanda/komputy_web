import type { Metadata } from "next";
import { MarketingLayout } from "@/components/marketing/templates/marketing-layout";
import { PricingProvider } from "@/components/marketing/molecules/pricing-context";
import { PricingPlans } from "@/components/marketing/organisms/pricing-plans";
import { PricingComparison } from "@/components/marketing/organisms/pricing-comparison";
import { PricingTestimonial } from "@/components/marketing/organisms/pricing-testimonial";
import { PricingFaq } from "@/components/marketing/organisms/pricing-faq";
import { pricingTestimonials } from "@/content/pages/pricing";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Komputy plans for IFRS 9 ECL and IFRS 16 lease accounting. Start with a free 14 day trial.",
};

export default function Page() {
  return (
    <MarketingLayout activePath="/pricing">
      {/* Slider starts on the Dual plan (tiers: Trial 0, Single 1 to 3, Dual 4 to 6, Enterprise 7). */}
      <PricingProvider initialPosition={5}>
        <PricingPlans />
        <PricingTestimonial testimonial={pricingTestimonials[0]} />
        <PricingComparison />
      </PricingProvider>
      <PricingTestimonial testimonial={pricingTestimonials[1]} />
      <PricingFaq />
    </MarketingLayout>
  );
}
