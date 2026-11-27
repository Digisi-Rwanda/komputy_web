import { GridPattern } from "@/components/marketing/atoms/grid-pattern";
import { GridColumn, GridSection } from "@/components/marketing/atoms/grid-section";
import { MarketingButton } from "@/components/marketing/atoms/marketing-button";
import { NavProductBadge } from "@/components/marketing/atoms/product-icon";
import { SectionHeading } from "@/components/marketing/atoms/section-heading";
import { SlideUp } from "@/components/marketing/atoms/slide-up";
import { productsContent, type ProductsContent } from "@/content/landing/products";
import { InterestForm } from "./interest-form";

const card =
  "group relative flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white p-6 transition-[box-shadow,transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-neutral-300 hover:shadow-md motion-reduce:hover:translate-y-0 sm:p-8";

/** Home `#products`: the two live modules in full, the two upcoming ones with an inline notify form. */
export function ProductsSection({ content = productsContent }: { content?: ProductsContent }) {
  return (
    <GridSection id="products" className="scroll-mt-14 border-y">
      <GridColumn className="border-x px-4 py-16 sm:px-10 sm:py-24">
        <span className="text-xs font-medium text-neutral-600">{content.label}</span>
        <SectionHeading title={content.title} description={content.description} className="mt-3 max-w-2xl" />
        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2">
          {content.cards.map((p, i) => (
            <SlideUp key={p.product} delay={i * 80} className={card}>
              <GridPattern
                cellSize={60}
                patternOffset={[-51, -23]}
                className="text-neutral-100 opacity-0 transition-opacity duration-300 [mask-image:linear-gradient(transparent,black,transparent)] group-hover:opacity-100"
              />
              <div className="relative flex items-center gap-3">
                <NavProductBadge product={p.product} size="md" />
                <h3 className="text-base font-semibold text-neutral-900">{p.title}</h3>
                {p.status === "soon" && (
                  <span className="rounded-md bg-neutral-100 px-1.5 py-0.5 text-xs font-semibold text-neutral-600">Soon</span>
                )}
              </div>
              <p className="relative mt-3 text-neutral-500">{p.description}</p>
              {p.status === "live" ? (
                <>
                  <ul className="relative mt-6 flex flex-col gap-2.5 text-sm text-neutral-700">
                    {p.bullets?.map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <svg className="mt-0.5 size-4 shrink-0 text-green-600" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M20 6 9 17l-5-5" />
                        </svg>
                        {b}
                      </li>
                    ))}
                  </ul>
                  <div className="relative mt-auto flex flex-wrap items-center justify-between gap-4 pt-8">
                    <p className="text-sm font-medium text-neutral-900">{p.outcome}</p>
                    {p.cta && (
                      <MarketingButton size="sm" className="mx-0" href={p.cta.href}>
                        {p.cta.label}
                      </MarketingButton>
                    )}
                  </div>
                </>
              ) : (
                <div className="relative mt-auto pt-6 [&_form]:mx-0 [&_form]:max-w-none [&_[role=status]]:max-w-none [&_[role=status]]:p-4">
                  <InterestForm
                    serviceId={p.product}
                    serviceName={p.title}
                    successText={content.notify.successText}
                    submitLabel={content.notify.label}
                  />
                </div>
              )}
            </SlideUp>
          ))}
        </div>
      </GridColumn>
    </GridSection>
  );
}
