import { FileContent } from "@/components/icons/nucleo/file-content";
import { History } from "@/components/icons/nucleo/history";
import { Layers3 } from "@/components/icons/nucleo/layers-3";
import { Refresh2 } from "@/components/icons/nucleo/refresh2";
import { ShieldCheck } from "@/components/icons/nucleo/shield-check";
import { Eyebrow } from "@/components/marketing/atoms/eyebrow";
import { HeroRibbons } from "@/components/marketing/atoms/hero-ribbons";
import { MarketingButton } from "@/components/marketing/atoms/marketing-button";
import { SiteContainer } from "@/components/marketing/atoms/site-container";
import { SlideUp } from "@/components/marketing/atoms/slide-up";
import { HeroDashboard } from "@/components/marketing/molecules/hero-dashboard";
import { LaptopFrame } from "@/components/marketing/molecules/laptop-frame";
import {
  heroContent,
  trustItems,
  type HeroContent,
} from "@/content/landing/hero";

const icons = {
  file: FileContent,
  security: ShieldCheck,
  layers: Layers3,
  refresh: Refresh2,
  audit: History,
};
const button =
  "mx-0 h-12 w-full max-w-none px-7 text-center text-base sm:w-auto sm:max-w-fit lg:h-[52px]";

/**
 * Home hero: a full-bleed mint band (the island nav floats over its top), one screen tall on
 * laptops and up. Text on the left (read first), the workspace laptop on the right over teal ribbons that run to the
 * card's right and bottom edges. Type and spacing scale with the viewport through clamp().
 */
export function HomeHero({
  content = heroContent,
  trust = trustItems,
}: {
  content?: HeroContent;
  trust?: typeof trustItems;
}) {
  const { eyebrow, title, description, primaryCta, secondaryCta, panel } =
    content;
  return (
    <section className="relative isolate flex flex-col justify-center overflow-hidden bg-mint-400 pb-24 pt-28 sm:pb-28 sm:pt-32 lg:min-h-[max(680px,100svh)] lg:pb-28 lg:pt-32">
      <HeroRibbons className="absolute bottom-0 right-0 -z-10 h-[55%] w-full [mask-image:linear-gradient(to_bottom,transparent,black_35%,black_75%,transparent)] lg:h-full lg:w-[72%] lg:[mask-image:linear-gradient(to_bottom,black_65%,transparent),linear-gradient(to_right,transparent,black_30%)] lg:[mask-composite:intersect]" />
      {/* hand off to the products section's ice background, no hard seam */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[220px] bg-gradient-to-b from-mint-250/0 to-mint-250"
      />

      <SiteContainer className="grid grid-cols-1 gap-x-[clamp(2.5rem,5vw,5rem)] gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-y-12">
        <div className="max-w-2xl lg:self-end">
          <SlideUp>
            <Eyebrow className="text-brand-800 [&>span]:bg-brand-700">{eyebrow}</Eyebrow>
          </SlideUp>
          <SlideUp offset={20}>
            <h1 className="font-display mt-5 text-balance text-[clamp(2.5rem,1.4rem+3.4vw,5.25rem)] font-medium leading-[1.04] tracking-[-0.025em] text-navy-900">
              {title}
            </h1>
          </SlideUp>
          <SlideUp delay={150}>
            <p className="mt-6 max-w-[36rem] text-pretty text-[clamp(1.05rem,0.95rem+0.35vw,1.35rem)] leading-relaxed text-navy-600">
              {description}
            </p>
          </SlideUp>
          <SlideUp
            delay={250}
            className="mt-9 flex flex-col gap-3 sm:flex-row lg:mt-10"
          >
            <MarketingButton className={button} href={primaryCta.href}>
              {primaryCta.label}
            </MarketingButton>
            <MarketingButton
              variant="secondary"
              className={button}
              href={secondaryCta.href}
            >
              {secondaryCta.label}
            </MarketingButton>
          </SlideUp>
        </div>

        <SlideUp
          delay={450}
          offset={24}
          className="relative mx-auto w-full max-w-2xl lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:max-w-none lg:self-center"
        >
          <LaptopFrame tilt className="px-[6%] lg:pl-[2%] lg:pr-0">
            <HeroDashboard panel={panel} />
          </LaptopFrame>
        </SlideUp>
        <SlideUp delay={400} className="lg:col-start-1 lg:row-start-2">
          <ul className="flex max-w-2xl flex-wrap gap-2.5">
            {trust.map(({ icon, label }) => {
              const Icon = icons[icon];
              return (
                <li
                  key={label}
                  className="flex items-center gap-2 rounded-full bg-pure-white/85 py-1.5 pl-1.5 pr-3.5 text-[13px] font-semibold text-navy-800 shadow-[0_2px_8px_-4px_rgba(11,45,77,0.18)] ring-1 ring-brand-600/15 backdrop-blur"
                >
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-600 text-pure-white ring-2 ring-brand-100">
                    <Icon className="size-3.5" />
                  </span>
                  {label}
                </li>
              );
            })}
          </ul>
        </SlideUp>
      </SiteContainer>
    </section>
  );
}
