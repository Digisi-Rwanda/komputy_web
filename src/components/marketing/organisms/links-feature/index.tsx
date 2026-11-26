"use client";

import { FeatureSlides, type FeatureSlide } from "@/components/marketing/molecules/feature-slides";
import { ProductSection } from "@/components/marketing/molecules/product-section";
import { linksFeatureContent } from "@/content/landing/links-feature";
import { BuildUpGraphic, MatricesGraphic, MovementGraphic } from "./feature-graphics";
import { GlobeIcon, QrIcon, ToggleIcon } from "./feature-icons";

const slides = {
  matrices: { icon: QrIcon, graphic: MatricesGraphic },
  buildup: { icon: ToggleIcon, graphic: BuildUpGraphic },
  movement: { icon: GlobeIcon, graphic: MovementGraphic },
} satisfies Record<string, Pick<FeatureSlide, "icon" | "graphic">>;

/** ECL deep dive: 5s autoplaying slides (PD matrix, ECL build up, movement) + testimonial. */
export function LinksFeature({ content = linksFeatureContent }: { content?: typeof linksFeatureContent }) {
  return (
    <ProductSection
      product="links"
      eyebrow={content.eyebrow}
      title={content.title}
      description={content.description}
      linkText={content.linkText}
      linkHref={content.linkHref}
      testimonial={content.testimonial}
    >
      <FeatureSlides features={content.features.map(({ key, ...f }) => ({ ...f, ...slides[key] }))} />
    </ProductSection>
  );
}
