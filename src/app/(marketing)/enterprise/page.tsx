import { EnterpriseAttribution } from "@/components/marketing/organisms/enterprise-attribution";
import { EnterpriseCta } from "@/components/marketing/organisms/enterprise-cta";
import { EnterpriseHero } from "@/components/marketing/organisms/enterprise-hero";
import { EnterpriseLogoWall } from "@/components/marketing/organisms/enterprise-logo-wall";
import { EnterpriseRewards } from "@/components/marketing/organisms/enterprise-rewards";
import { EnterpriseScale } from "@/components/marketing/organisms/enterprise-scale";
import { EnterpriseTeam } from "@/components/marketing/organisms/enterprise-team";
import { EnterpriseTestimonial } from "@/components/marketing/organisms/enterprise-testimonial";
import { MarketingLayout } from "@/components/marketing/templates/marketing-layout";
import { enterpriseTestimonials } from "@/content/pages/enterprise";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Enterprise",
  description: "Komputy for banks and financial groups: IFRS 9 ECL and IFRS 16 leases across every entity, with SSO, SLA and audit ready controls.",
};

export default function Page() {
  return (
    <MarketingLayout activePath="/enterprise">
      <EnterpriseHero />
      <EnterpriseLogoWall />
      <EnterpriseTestimonial content={enterpriseTestimonials.kivu} />
      <EnterpriseScale />
      <EnterpriseAttribution />
      <EnterpriseTestimonial content={enterpriseTestimonials.northgate} className="py-20" />
      <EnterpriseRewards />
      <EnterpriseTeam />
      <EnterpriseTestimonial content={enterpriseTestimonials.lakeshore} />
      <EnterpriseCta />
    </MarketingLayout>
  );
}
