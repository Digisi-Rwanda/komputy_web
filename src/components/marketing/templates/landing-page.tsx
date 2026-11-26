import { AnalyticsFeature } from "@/components/marketing/organisms/analytics-feature";
import { ApiFeature } from "@/components/marketing/organisms/api-feature";
import { Changelog } from "@/components/marketing/organisms/changelog";
import { CtaDark } from "@/components/marketing/organisms/cta-dark";
import { Customers } from "@/components/marketing/organisms/customers";
import { Hero } from "@/components/marketing/organisms/hero";
import { HowItWorks } from "@/components/marketing/organisms/how-it-works";
import { Integrations } from "@/components/marketing/organisms/integrations";
import { LandingFaq } from "@/components/marketing/organisms/landing-faq";
import { LinksFeature } from "@/components/marketing/organisms/links-feature";
import { LogoWall } from "@/components/marketing/organisms/logo-wall";
import { Outcomes } from "@/components/marketing/organisms/outcomes";
import { PartnersFeature } from "@/components/marketing/organisms/partners-feature";
import { PricingTeaser } from "@/components/marketing/organisms/pricing-teaser";
import { ProductShowcase } from "@/components/marketing/organisms/product-showcase";
import { ScaleStats } from "@/components/marketing/organisms/scale-stats";
import { TrustStrip } from "@/components/marketing/organisms/trust-strip";
import { MarketingLayout } from "@/components/marketing/templates/marketing-layout";

/** Komputy home page on the dub landing skeleton. */
export function LandingPage() {
  return (
    <MarketingLayout activePath="/">
      <Hero />
      <TrustStrip />
      <ProductShowcase />
      <LogoWall />
      <Outcomes />
      <HowItWorks />
      <LinksFeature />
      <AnalyticsFeature />
      <Integrations />
      <PartnersFeature />
      <ScaleStats />
      <ApiFeature />
      <PricingTeaser />
      <Customers />
      <Changelog />
      <LandingFaq />
      {/* Spacer band between the FAQ and the dark CTA. */}
      <div className="grid-section border-grid-border relative overflow-clip border-y border-b-0 px-4 [.grid-section_~_&]:border-t-0">
        <div className="max-w-grid-width border-grid-border relative z-0 mx-auto h-12 border-x" />
      </div>
      <CtaDark />
    </MarketingLayout>
  );
}
