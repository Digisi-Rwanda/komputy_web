import { MarketingLayout } from "@/components/marketing/templates/marketing-layout";
import { SecurityPage } from "@/components/marketing/organisms/security-page";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Security",
  description: "How Komputy isolates, encrypts and audits your data, and how support access works.",
  alternates: { canonical: "/security" },
};

export default function Page() {
  return <MarketingLayout activePath="/security"><SecurityPage /></MarketingLayout>;
}
