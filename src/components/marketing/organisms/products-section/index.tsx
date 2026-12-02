import { Eyebrow } from "@/components/marketing/atoms/eyebrow";
import { SectionArc } from "@/components/marketing/atoms/section-arc";
import { MarketingButton } from "@/components/marketing/atoms/marketing-button";
import { SiteContainer } from "@/components/marketing/atoms/site-container";
import { SlideUp } from "@/components/marketing/atoms/slide-up";
import { ProductCard } from "@/components/marketing/molecules/product-card";
import {
  CreditVignette,
  EclVignette,
  Ifrs17Vignette,
  LeasesVignette,
} from "@/components/marketing/molecules/product-vignettes";
import {
  productsContent,
  type ProductsContent,
} from "@/content/landing/products";
import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";
import { InterestForm } from "./interest-form";

const vignettes = {
  ecl: <EclVignette />,
  leases: <LeasesVignette />,
  "credit-score": <CreditVignette />,
  ifrs17: <Ifrs17Vignette />,
};

/**
 * Home `#products`: opens with a convex arc over the logos band and a soft teal halo, a split header,
 * then a 7/5 and 5/7 bento of product cards with live vignettes. Same fluid width as the nav and hero.
 */
export function ProductsSection({
  content = productsContent,
}: {
  content?: ProductsContent;
}) {
  return (
    <section
      id="products"
      className="relative isolate z-10 scroll-mt-24 bg-white"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-[10%] -top-[18rem] size-[min(900px,90vw)] rounded-full bg-[radial-gradient(closest-side,theme(colors.brand.300/0.22),transparent)] [mask-image:linear-gradient(to_bottom,transparent_32%,black_60%)]"
        />
      </div>
      <SectionArc className="absolute inset-x-0 bottom-full h-[clamp(36px,5vw,80px)] text-white" />

      <SiteContainer className="pb-[clamp(4rem,8vw,8rem)] pt-[clamp(3rem,6vw,6rem)]">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
          <SlideUp>
            <Eyebrow>{content.label}</Eyebrow>
            <h2 className="font-display mt-4 max-w-[16ch] text-balance text-[clamp(2rem,1.2rem+2.2vw,3.5rem)] font-medium leading-[1.06] tracking-[-0.02em] text-navy-900">
              {content.title}
            </h2>
          </SlideUp>
          <SlideUp delay={120} className="lg:justify-self-end lg:pb-1.5">
            <p className="max-w-[30rem] text-pretty text-[clamp(1rem,0.95rem+0.25vw,1.2rem)] leading-relaxed text-navy-600">
              {content.description}
            </p>
            <a
              href={content.pricingLink.href}
              className="group/link mt-4 inline-flex items-center gap-1.5 text-[15px] font-semibold text-brand-700 hover:text-brand-800"
            >
              {content.pricingLink.label}
              <ArrowRight className="size-4 transition-transform duration-200 group-hover/link:translate-x-0.5" />
            </a>
          </SlideUp>
        </div>

        <div className="mt-[clamp(2.5rem,4vw,4rem)] grid grid-cols-1 gap-[clamp(1rem,1.5vw,1.5rem)] md:grid-cols-2 lg:grid-cols-12">
          {content.cards.map((card, i) => (
            <SlideUp
              key={card.product}
              delay={i * 80}
              className={cn(
                card.span === 7 ? "lg:col-span-7" : "lg:col-span-5",
              )}
            >
              <ProductCard
                card={card}
                vignette={vignettes[card.product]}
                sampleNote={content.sampleNote}
                footer={
                  card.status === "live" ? (
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <p className="text-sm font-medium text-navy-900">
                        {card.outcome}
                      </p>
                      {card.cta && (
                        <MarketingButton
                          size="sm"
                          className="mx-0 h-10 px-5"
                          href={card.cta.href}
                        >
                          {card.cta.label}
                        </MarketingButton>
                      )}
                    </div>
                  ) : (
                    <div className="[&_[role=status]]:max-w-none [&_form]:mx-0 [&_form]:max-w-none">
                      <InterestForm
                        serviceId={card.product}
                        serviceName={card.title}
                        successText={content.notify.successText}
                        submitLabel={content.notify.label}
                      />
                    </div>
                  )
                }
              />
            </SlideUp>
          ))}
        </div>
      </SiteContainer>
    </section>
  );
}
