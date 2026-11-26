import type { Metadata } from "next";
import { GridColumn, GridSection } from "@/components/marketing/atoms/grid-section";
import { CustomersPageCta } from "@/components/marketing/organisms/customers-page-cta";
import { CustomersPageHero } from "@/components/marketing/organisms/customers-page-hero";
import { CustomersPageList } from "@/components/marketing/organisms/customers-page-list";
import { CustomersPageLogoGrid } from "@/components/marketing/organisms/customers-page-logo-grid";
import { CustomersPageTestimonials } from "@/components/marketing/organisms/customers-page-testimonials";
import { MarketingLayout } from "@/components/marketing/templates/marketing-layout";

export const metadata: Metadata = {
  title: "Customers | Komputy",
  description: "How banks, lessors and microfinance institutions run IFRS 9 and IFRS 16 on Komputy.",
};

export default function CustomersPage() {
  return (
    <MarketingLayout activePath="/customers">
      <CustomersPageHero />
      <CustomersPageLogoGrid />
      <CustomersPageTestimonials />
      <CustomersPageList />
      <GridSection className="border-y">
        <GridColumn className="h-12 border-x" />
      </GridSection>
      <CustomersPageCta />
    </MarketingLayout>
  );
}
