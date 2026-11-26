import { GridColumn, GridSection } from "@/components/marketing/atoms/grid-section";
import { MarketingButton } from "@/components/marketing/atoms/marketing-button";
import { CustomerLogoTile } from "@/components/marketing/molecules/customer-logo-tile";
import { CustomerTestimonialCard } from "@/components/marketing/molecules/customer-testimonial-card";
import { customersContent } from "@/content/landing/customers";

export function Customers({ content = customersContent }: { content?: typeof customersContent }) {
  return (
    <GridSection className="border-y">
      <GridColumn className="border-x pt-20">
        <div className="flex flex-col items-center px-4 text-center">
          <h2 className="font-display max-w-lg text-pretty text-3xl font-medium text-neutral-900 sm:text-4xl md:text-5xl">
            {content.title}
          </h2>
          <p className="mt-3 max-w-xl text-pretty text-base text-neutral-500 sm:text-lg">{content.description}</p>
          <div className="mt-8 flex flex-wrap gap-2">
            <MarketingButton variant="secondary" className="text-neutral-900" href={content.cta.href}>
              {content.cta.label}
            </MarketingButton>
          </div>
        </div>
        <div className="border-grid-border mt-12 border-t">
          <div className="bg-grid-border grid grid-cols-2 gap-px md:grid-cols-4">
            {content.tiles.map((tile) =>
              tile.kind === "logo" ? (
                <CustomerLogoTile key={tile.name} logo={tile} />
              ) : (
                <CustomerTestimonialCard key={tile.person.name} testimonial={tile} />
              ),
            )}
          </div>
        </div>
      </GridColumn>
    </GridSection>
  );
}
