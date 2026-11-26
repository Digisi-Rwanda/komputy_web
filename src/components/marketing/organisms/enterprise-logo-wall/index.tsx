import { LogoWall } from "@/components/marketing/organisms/logo-wall";
import {
  logoWallContent,
  type LogoWallContent,
} from "@/content/landing/logo-wall";
import {
  enterpriseLogoWall,
  type EnterpriseLogoWallContent,
} from "@/content/pages/enterprise";

/** Enterprise logo wall: the shared LogoWall (mobile flip, case-study quote cards) fed with this page's logos. */
export function EnterpriseLogoWall({
  content = enterpriseLogoWall,
}: {
  content?: EnterpriseLogoWallContent;
}) {
  // Quotes live with the home-page logo wall; reuse them for the same companies.
  const quotes = new Map(logoWallContent.logos.map((l) => [l.id, l.quote]));
  const wall: LogoWallContent = {
    ...logoWallContent,
    tagline: content.tagline,
    viewAll: content.viewAll,
    caseStudyLabel: content.caseStudyLabel,
    logos: content.logos.map((l) => ({
      id: l.name.toLowerCase().replace(/ /g, "-"),
      name: l.name,
      path: l.href,
      caseStudy: l.caseStudy,
      quote: quotes.get(l.name.toLowerCase().replace(/ /g, "-")),
    })),
  };
  return <LogoWall content={wall} />;
}
