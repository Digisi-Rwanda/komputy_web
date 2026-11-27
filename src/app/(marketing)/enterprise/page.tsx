import { EnterpriseCta } from "@/components/marketing/organisms/enterprise-cta";
import { MarketingLayout } from "@/components/marketing/templates/marketing-layout";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Enterprise",
  description: "Komputy for banks and financial groups: IFRS 9 ECL and IFRS 16 leases across every entity, with SSO, SLA and audit ready controls.",
};

export default function Page() {
  return (
    <MarketingLayout activePath="/enterprise">
      <EnterpriseCta />
    </MarketingLayout>
  );
}
