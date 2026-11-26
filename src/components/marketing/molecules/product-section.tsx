import { GridColumn, GridSection } from "@/components/marketing/atoms/grid-section";
import { MarketingButton } from "@/components/marketing/atoms/marketing-button";
import type { ReactNode } from "react";
import type { Product } from "./product-icon";
import { SectionEyebrow } from "./section-eyebrow";
import { TestimonialQuote, type Testimonial } from "./testimonial-quote";

/** Shell shared by the Links / Analytics / Partners home sections: eyebrow, heading, CTA, demo band, quote. */
export function ProductSection({
  product,
  eyebrow,
  title,
  description,
  linkText,
  linkHref,
  testimonial,
  children,
}: {
  product: Product;
  eyebrow: string;
  title: ReactNode;
  description: ReactNode;
  linkText: string;
  linkHref: string;
  testimonial?: Testimonial;
  children: ReactNode;
}) {
  return (
    <GridSection className="border-y">
      <GridColumn className="border-x pb-10 pt-10 sm:pt-20">
        <div className="flex flex-col px-4 sm:px-10">
          <SectionEyebrow product={product} label={eyebrow} />
          <h2 className="font-display mt-3 max-w-lg text-pretty text-3xl font-medium text-neutral-900 sm:text-4xl md:text-5xl">{title}</h2>
          <p className="mt-3 max-w-xl text-pretty text-base text-neutral-500 sm:text-lg">{description}</p>
          <div className="mt-8">
            <MarketingButton href={linkHref} variant="secondary" className="mx-[unset] flex rounded-lg text-neutral-900">
              {linkText}
            </MarketingButton>
          </div>
        </div>
        <div className="border-grid-border mt-10 border-y bg-neutral-50 sm:mt-20">{children}</div>
        {testimonial && <TestimonialQuote testimonial={testimonial} />}
      </GridColumn>
    </GridSection>
  );
}
