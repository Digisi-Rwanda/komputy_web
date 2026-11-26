"use client";

import { GridColumn, GridSection } from "@/components/marketing/atoms/grid-section";
import { MarketingButton } from "@/components/marketing/atoms/marketing-button";
import { CodeTabs } from "@/components/marketing/molecules/code-tabs";
import { FeatureSlides, type FeatureSlide } from "@/components/marketing/molecules/feature-slides";
import { apiFeatureContent, type ApiFeatureKey } from "@/content/landing/api-feature";
import { EvidenceIcon, MakerCheckerIcon, ReproducibleIcon, recordIcons } from "./graphics";

const slideIcons: Record<ApiFeatureKey, FeatureSlide["icon"]> = {
  reproducible: ReproducibleIcon,
  makerChecker: MakerCheckerIcon,
  evidence: EvidenceIcon,
};

/** Audit trail home section: 5s autoplaying slides, each a code tab window of the run record, closed by the security line. */
export function ApiFeature({ content = apiFeatureContent }: { content?: typeof apiFeatureContent }) {
  const graphic = (key: ApiFeatureKey) => (
    <div className="size-full pt-5 sm:pt-12">
      <CodeTabs tabs={content.tabs[key].map((t) => ({ ...t, icon: recordIcons[t.slug as keyof typeof recordIcons] }))} />
    </div>
  );

  return (
    <GridSection className="border-y">
      <GridColumn className="border-x pb-10 pt-10 sm:pt-20">
        <div className="flex flex-col px-4 sm:px-10">
          <div className="flex items-center gap-2">
            <span className="flex size-4 items-center justify-center rounded border border-black/5 bg-neutral-400 text-neutral-900">
              <svg className="size-2.5" fill="none" height="12" viewBox="0 0 12 12" width="12">
                <path
                  d="M7.311 2.624a1.126 1.126 0 0 1 1.506-.077l.086.077 1.519 1.52.18.199a2.626 2.626 0 0 1-.18 3.514L8.903 9.375l-.086.078a1.126 1.126 0 0 1-1.506-1.669l1.52-1.52.048-.058a.38.38 0 0 0 0-.412l-.048-.06-1.52-1.518-.077-.086a1.126 1.126 0 0 1 .077-1.506M3.183 2.547A1.126 1.126 0 0 1 4.766 4.13l-.078.086-1.52 1.519a.375.375 0 0 0 0 .53l1.52 1.52.078.085a1.125 1.125 0 0 1-1.583 1.583l-.086-.078-1.519-1.518a2.626 2.626 0 0 1 0-3.713l1.519-1.52z"
                  fill="currentColor"
                />
              </svg>
            </span>
            <span className="text-xs font-medium text-neutral-600">{content.eyebrow}</span>
          </div>
          <h2 className="font-display mt-3 max-w-lg text-pretty text-3xl font-medium text-neutral-900 sm:text-4xl md:text-5xl">
            {content.title}
          </h2>
          <p className="mt-3 max-w-xl text-pretty text-base text-neutral-500 sm:text-lg">{content.description}</p>
          <div className="mt-8">
            <MarketingButton href={content.linkHref} variant="secondary" className="mx-[unset] flex rounded-lg text-neutral-900">
              {content.linkText}
            </MarketingButton>
          </div>
        </div>
        <div className="border-grid-border mt-10 border-y bg-neutral-50 sm:mt-20">
          <FeatureSlides
            graphicContainerClassName="h-[360px] sm:h-[440px]"
            colorClassName="text-neutral-900"
            features={content.features.map(({ key, ...f }) => ({ ...f, icon: slideIcons[key], graphic: graphic(key) }))}
          />
        </div>
        <div className="border-grid-border flex items-start gap-3 border-b px-4 py-10 sm:px-12">
          <svg className="mt-0.5 size-5 shrink-0 text-neutral-500" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
          <p className="max-w-2xl text-pretty text-base text-neutral-600 sm:text-lg">{content.security}</p>
        </div>
      </GridColumn>
    </GridSection>
  );
}
