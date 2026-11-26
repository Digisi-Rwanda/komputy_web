import { MarketingLayout } from "@/components/marketing/templates/marketing-layout";
import { UpdatesPage } from "@/components/marketing/organisms/updates-page";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Changelog",
  description: "All the latest updates, improvements and fixes to Komputy.",
  alternates: { canonical: "/updates", types: { "application/rss+xml": "/updates/rss.xml" } },
};

export default function Page() {
  return <MarketingLayout activePath="/updates"><UpdatesPage /></MarketingLayout>;
}
