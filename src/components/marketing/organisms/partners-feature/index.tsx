"use client";

import { FeatureSlides, type FeatureSlide } from "@/components/marketing/molecules/feature-slides";
import { ProductSection } from "@/components/marketing/molecules/product-section";
import { partnersFeature, type PartnersFeatureContent } from "@/content/landing/partners-feature";
import { CloseChecklistGraphic, FeatureIcon, RegisterGraphic, RollForwardGraphic } from "./graphics";
import { PlayDemoButton } from "./play-demo-button";

/** Home "Lease Accounting" deep dive: close checklist / register / roll forward slides. */
export function PartnersFeature({ content = partnersFeature }: { content?: PartnersFeatureContent }) {
  const graphics: Record<(typeof content.features)[number]["icon"], FeatureSlide["graphic"]> = {
    close: ({ isActive }) => (
      <div className="relative flex size-full items-center justify-center pt-5 sm:pt-12">
        <CloseChecklistGraphic steps={content.close} isActive={isActive} />
        <PlayDemoButton {...content.demo} />
      </div>
    ),
    register: ({ isActive }) => (
      <div className="flex size-full items-center justify-center pb-6">
        <RegisterGraphic register={content.register} isActive={isActive} />
      </div>
    ),
    rollforward: ({ isActive }) => (
      <div className="flex size-full items-center justify-center">
        <RollForwardGraphic rows={content.rollForward} isActive={isActive} />
      </div>
    ),
  };

  return (
    <ProductSection
      product="partners"
      eyebrow={content.eyebrow}
      title={content.title}
      description={content.description}
      linkText={content.cta.text}
      linkHref={content.cta.href}
    >
      <FeatureSlides
        colorClassName="text-violet-600"
        features={content.features.map((f) => ({
          name: f.name,
          description: f.description,
          icon: ({ className }: { className?: string }) => <FeatureIcon name={f.icon} className={className} />,
          graphic: graphics[f.icon],
        }))}
      />
    </ProductSection>
  );
}
