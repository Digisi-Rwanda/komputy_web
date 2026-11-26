import { GridPattern } from "@/components/marketing/atoms/grid-pattern";
import { MarketingButton } from "@/components/marketing/atoms/marketing-button";
import { heroContent, type HeroContent } from "@/content/landing/hero";

/** Home hero: announcement pill, headline, CTAs over a fading grid. */
export function Hero({ content = heroContent }: { content?: HeroContent }) {
  return (
    <div className="grid-section border-grid-border relative overflow-clip border-b-0 px-4 [.grid-section_~_&]:border-t-0">
      <div className="max-w-grid-width border-grid-border relative z-0 mx-auto px-4 pb-20 pt-16 sm:px-12">
        <div className="border-grid-border pointer-events-none absolute inset-0 border-x [mask-image:linear-gradient(transparent,black)]" />
        <div className="pointer-events-none absolute inset-y-0 left-1/2 w-[1800px] -translate-x-1/2 opacity-100 [mask-composite:intersect] [mask-image:linear-gradient(transparent,black)]">
          <div className="absolute inset-x-[360px] inset-y-0">
            <GridPattern
              cellSize={60}
              strokeWidth={2}
              patternOffset={[1, 1]}
              className="text-grid-border/60 inset-[unset] bottom-0 right-full h-[600px] w-[360px] [mask-image:linear-gradient(90deg,transparent,black)]"
            />
            <GridPattern
              cellSize={60}
              strokeWidth={2}
              patternOffset={[0, 1]}
              className="text-grid-border/60 inset-[unset] bottom-0 left-full h-[600px] w-[360px] [mask-image:linear-gradient(270deg,transparent,black)]"
            />
          </div>
        </div>
        <div className="pointer-events-none absolute inset-x-px inset-y-0 overflow-hidden opacity-100 [mask-composite:intersect] [mask-image:linear-gradient(transparent,black),radial-gradient(130%_50%_at_50%_100%,transparent,black)]">
          <GridPattern
            cellSize={60}
            strokeWidth={2}
            patternOffset={[0, 1]}
            className="w-grid-width text-grid-border/60 inset-[unset] bottom-0 left-1/2 h-[600px] -translate-x-1/2"
          />
        </div>
        <div className="relative mx-auto flex w-full max-w-2xl flex-col items-center px-4 text-center">
          <a
            href={content.badge.href}
            className="animate-slide-up-fade motion-reduce:animate-fade-in group flex divide-neutral-300 rounded-full border border-neutral-300 bg-white text-xs font-medium drop-shadow-sm transition-colors duration-75 [--offset:10px] [animation-delay:0ms] [animation-duration:1s] [animation-fill-mode:both] hover:bg-neutral-50 sm:divide-x"
          >
            <span className="py-1.5 pl-4 text-neutral-800 sm:pr-2.5">{content.badge.label}</span>
            <span className="flex items-center gap-1.5 p-1.5 pl-2.5 text-neutral-500">
              <span className="hidden sm:block">{content.badge.cta}</span>
              <div className="rounded-full bg-neutral-100 p-0.5">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-arrow-up-right size-2.5 transition-transform duration-100 group-hover:-translate-y-px group-hover:translate-x-px"
                >
                  <path d="M7 7h10v10" />
                  <path d="M7 17 17 7" />
                </svg>
              </div>
            </span>
          </a>
          <h1 className="font-display animate-slide-up-fade motion-reduce:animate-fade-in mt-5 text-pretty text-center text-4xl font-medium text-neutral-900 [--offset:20px] [animation-delay:100ms] [animation-duration:1s] [animation-fill-mode:both] sm:text-5xl sm:leading-[1.15]">
            {content.title}
          </h1>
          <p className="animate-slide-up-fade motion-reduce:animate-fade-in mt-5 text-pretty text-base text-neutral-600 [--offset:10px] [animation-delay:200ms] [animation-duration:1s] [animation-fill-mode:both] sm:text-xl">
            {content.description}
          </p>
        </div>
        <div className="animate-slide-up-fade motion-reduce:animate-fade-in relative mx-auto mt-10 flex max-w-fit space-x-4 [--offset:5px] [animation-delay:300ms] [animation-duration:1s] [animation-fill-mode:both]">
          <MarketingButton href={content.primaryCta.href}>
            {content.primaryCta.label}
          </MarketingButton>
          <MarketingButton variant="secondary" href={content.secondaryCta.href}>
            {content.secondaryCta.label}
          </MarketingButton>
        </div>
      </div>
    </div>
  );
}
