import { CtaDark } from "@/components/marketing/organisms/cta-dark";
import { CustomerProof } from "@/components/marketing/organisms/customer-proof";
import { HomeHero } from "@/components/marketing/organisms/home-hero";
import { HowItWorks } from "@/components/marketing/organisms/how-it-works";
import { ProductsSection } from "@/components/marketing/organisms/products-section";
import { MarketingLayout } from "@/components/marketing/templates/marketing-layout";

/** Komputy home: hero, products, how it works, customers, closing CTA. */
export function LandingPage() {
  return (
    <MarketingLayout activePath="/">
      <HomeHero />
      <ProductsSection />
      <HowItWorks />
      <CustomerProof />
      {/* Spacer band before the dark CTA. */}
      <div className="grid-section border-grid-border relative overflow-clip border-y border-b-0 px-4 [.grid-section_~_&]:border-t-0">
        <div className="max-w-grid-width border-grid-border relative z-0 mx-auto h-12 border-x" />
      </div>
      <CtaDark />
    </MarketingLayout>
  );
}
