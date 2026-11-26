"use client";

import { FeatureSlides } from "@/components/marketing/molecules/feature-slides";
import { ProductSection } from "@/components/marketing/molecules/product-section";
import { analyticsFeature, type AnalyticsFeatureContent } from "@/content/landing/analytics-feature";
import { analyticsFeatureIcons } from "./icons";
import { SegmentsGraphic, StageSplitGraphic, TrendGraphic } from "./results-graphics";

const graphics = { stages: StageSplitGraphic, trend: TrendGraphic, segments: SegmentsGraphic };

/** Results and reporting: three autoplaying slides (stage split, ECL trend, segments) + quote. */
export function AnalyticsFeature({ content = analyticsFeature }: { content?: AnalyticsFeatureContent }) {
  return (
    <ProductSection
      product={content.product}
      eyebrow={content.eyebrow}
      title={content.title}
      description={content.description}
      linkText={content.linkText}
      linkHref={content.linkHref}
      testimonial={content.testimonial}
    >
      <FeatureSlides
        colorClassName={content.colorClassName}
        features={content.features.map((f) => ({ ...f, icon: analyticsFeatureIcons[f.icon], graphic: graphics[f.icon] }))}
      />
    </ProductSection>
  );
}
