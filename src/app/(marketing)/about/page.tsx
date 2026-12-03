import { AboutHero } from "@/components/marketing/organisms/about-hero";
import { AboutTeam } from "@/components/marketing/organisms/about-team";
import { AboutValues } from "@/components/marketing/organisms/about-values";
import { CtaDark } from "@/components/marketing/organisms/cta-dark";
import { MarketingLayout } from "@/components/marketing/templates/marketing-layout";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description:
    "Komputy gives finance and risk teams more time for impact and less time on complexity. Built in Kigali, backed by FSC (Rwanda) Limited.",
  alternates: { canonical: "/about" },
};

// Ladder: teal hero (fade) → values band (arc in, concave arc out) → white team → CTA (notch) → footer.
export default function Page() {
  return (
    <MarketingLayout activePath="/about">
      <AboutHero />
      <AboutValues />
      <AboutTeam />
      <CtaDark notch="white" />
    </MarketingLayout>
  );
}
