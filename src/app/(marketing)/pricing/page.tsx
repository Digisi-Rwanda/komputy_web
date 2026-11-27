import type { Metadata } from "next";
import { MarketingLayout } from "@/components/marketing/templates/marketing-layout";
import { PricingPlans } from "@/components/marketing/organisms/pricing-plans";
import { PricingFaq } from "@/components/marketing/organisms/pricing-faq";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Komputy plans for IFRS 9 ECL and IFRS 16 lease accounting. Start with a free 14 day trial.",
};

export default function Page() {
  return (
    <MarketingLayout activePath="/pricing">
      <PricingPlans />
      <PricingFaq />
    </MarketingLayout>
  );
}
