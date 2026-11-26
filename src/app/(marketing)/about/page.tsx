import { GridSection } from "@/components/marketing/atoms/grid-section";
import { AboutHero } from "@/components/marketing/organisms/about-hero";
import { AboutInvestors } from "@/components/marketing/organisms/about-investors";
import { AboutLife } from "@/components/marketing/organisms/about-life";
import { AboutTeam } from "@/components/marketing/organisms/about-team";
import { AboutTimeline } from "@/components/marketing/organisms/about-timeline";
import { AboutValues } from "@/components/marketing/organisms/about-values";
import { CtaDark } from "@/components/marketing/organisms/cta-dark";
import { LogoWall } from "@/components/marketing/organisms/logo-wall";
import { MarketingLayout } from "@/components/marketing/templates/marketing-layout";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "About | Komputy",
  description: "Komputy gives finance and risk teams more time for impact and less time on complexity. Built in Kigali, powered by FSC (Rwanda) Limited.",
};

export default function Page() {
  return (
    <MarketingLayout activePath="/about">
      <AboutHero />
      <LogoWall />
      <AboutValues />
      <AboutTimeline />
      <AboutTeam />
      <AboutLife />
      <AboutInvestors />
      <GridSection className="border-t border-neutral-150">
        <div className="relative z-0 mx-auto h-12 max-w-grid-width border-grid-border">
          <div className="pointer-events-none absolute inset-0 border-x border-neutral-150 [mask-image:linear-gradient(black,transparent)]" />
        </div>
      </GridSection>
      <CtaDark />
    </MarketingLayout>
  );
}
