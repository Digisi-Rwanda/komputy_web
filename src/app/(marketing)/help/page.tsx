import { HelpPage } from "@/components/marketing/organisms/help-page";
import { MarketingLayout } from "@/components/marketing/templates/marketing-layout";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Help",
  description: "Answers about the Komputy free trial, ECL runs, lease accounting, data templates and security.",
  alternates: { canonical: "/help" },
};

export default function Page() {
  return (
    <MarketingLayout activePath="/help">
      <HelpPage />
    </MarketingLayout>
  );
}
