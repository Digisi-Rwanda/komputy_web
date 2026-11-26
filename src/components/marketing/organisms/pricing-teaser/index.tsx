import { pricingTeaser } from "@/content/landing/pricing-teaser";
import { cn } from "@/lib/utils";

/** Compact three plan strip for the landing page, in the pricing-plans card look. */
export function PricingTeaser({ content = pricingTeaser }: { content?: typeof pricingTeaser }) {
  return (
    <div className="grid-section border-grid-border relative overflow-clip border-t px-4 [.grid-section_~_&]:border-t-0">
      <div className="max-w-grid-width border-grid-border relative z-0 mx-auto border-x">
        <div className="px-4 pb-8 pt-14 text-center sm:px-10 sm:pt-20">
          <span className="text-xs font-medium uppercase tracking-wide text-neutral-500">{content.eyebrow}</span>
          <h2 className="font-display mx-auto mt-3 max-w-xl text-balance text-3xl font-medium text-neutral-900 sm:text-4xl">
            {content.title}
          </h2>
        </div>
        <div className="p-2">
          <div className="grid gap-2 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50 p-2 md:grid-cols-3 md:gap-0 md:p-0">
            {content.plans.map((plan, i) => (
              <div
                key={plan.name}
                className={cn(
                  "flex flex-col gap-6 rounded-lg bg-white p-4 md:rounded-none md:bg-transparent",
                  i > 0 && "md:border-l md:border-neutral-200",
                  plan.featured && "md:bg-white",
                )}
              >
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-medium leading-6 tracking-[-0.02em] text-neutral-800">{plan.name}</h3>
                    {plan.featured && (
                      <div className="w-fit whitespace-nowrap rounded-full bg-violet-200 px-1.5 pb-1 pt-[5px] text-center text-[0.5rem] font-semibold uppercase leading-[1.1] text-violet-900">
                        Most popular
                      </div>
                    )}
                  </div>
                  <div className="flex items-baseline gap-1 font-medium">
                    <span className="text-2xl leading-8 tracking-[-0.02em] text-neutral-800">{plan.price}</span>
                    {plan.unit && <span className="text-sm tracking-[-0.02em] text-neutral-900/50">{plan.unit}</span>}
                  </div>
                  <p className="max-w-[260px] text-pretty text-xs font-medium tracking-[-0.02em] text-neutral-500">{plan.detail}</p>
                </div>
                <a
                  href={plan.cta.href}
                  className={cn(
                    "mt-auto flex h-9 w-full items-center justify-center whitespace-nowrap rounded-[10px] border px-3 text-sm transition-all",
                    plan.featured
                      ? "border-black bg-black text-white hover:ring-4 hover:ring-neutral-200"
                      : "border-neutral-200 bg-white text-neutral-900 shadow-[0_1px_3px_0_rgba(0,0,0,0.03)] hover:bg-neutral-50",
                  )}
                >
                  {plan.cta.label}
                </a>
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col items-center gap-4 px-4 pb-14 pt-6 text-center sm:pb-20">
          <p className="text-sm text-neutral-500">{content.note}</p>
          <a
            href={content.link.href}
            className="rounded-lg border border-neutral-200 bg-white px-5 py-2.5 text-sm font-medium text-neutral-900 shadow-sm transition-all hover:border-neutral-400 hover:ring-4 hover:ring-neutral-200"
          >
            {content.link.label}
          </a>
        </div>
      </div>
    </div>
  );
}
