import { AboutTeam } from "@/components/marketing/organisms/about-team";
import { AboutValues } from "@/components/marketing/organisms/about-values";
import { MarketingLayout } from "@/components/marketing/templates/marketing-layout";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "About | Komputy",
  description: "Komputy gives finance and risk teams more time for impact and less time on complexity. Built in Kigali, powered by FSC (Rwanda) Limited.",
};

export default function Page() {
  return (
    <MarketingLayout activePath="/about">
      <AboutValues />
      <AboutTeam />
    </MarketingLayout>
  );
}
