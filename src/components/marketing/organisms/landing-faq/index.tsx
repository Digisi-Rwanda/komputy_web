import { PricingFaq } from "@/components/marketing/organisms/pricing-faq";
import { landingFaq } from "@/content/landing/faq";

/** Landing FAQ: the pricing-faq accordion with the Komputy questions. */
export function LandingFaq({ content = landingFaq }: { content?: typeof landingFaq }) {
  return <PricingFaq content={content} />;
}
