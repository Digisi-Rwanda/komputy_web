import { CtaDark } from "@/components/marketing/organisms/cta-dark";
import { CustomerProof } from "@/components/marketing/organisms/customer-proof";
import { HomeHero } from "@/components/marketing/organisms/home-hero";
import { HowItWorks } from "@/components/marketing/organisms/how-it-works";
import { ProductsSection } from "@/components/marketing/organisms/products-section";
import { MarketingLayout } from "@/components/marketing/templates/marketing-layout";

/** Komputy home: hero, customer logos, products, how it works, closing CTA. */
export function LandingPage() {
  return (
    <MarketingLayout activePath="/">
      <HomeHero />
      <CustomerProof />
      <ProductsSection />
      <HowItWorks />
      <CtaDark />
    </MarketingLayout>
  );
}
