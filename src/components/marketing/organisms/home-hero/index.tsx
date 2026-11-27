import { FileContent } from "@/components/icons/nucleo/file-content";
import { History } from "@/components/icons/nucleo/history";
import { Layers3 } from "@/components/icons/nucleo/layers-3";
import { Refresh2 } from "@/components/icons/nucleo/refresh2";
import { ShieldCheck } from "@/components/icons/nucleo/shield-check";
import { KomputyLogo } from "@/components/komputy/shared/komputy-logo";
import { MarketingButton } from "@/components/marketing/atoms/marketing-button";
import { SlideUp } from "@/components/marketing/atoms/slide-up";
import { heroContent, trustItems, type HeroContent } from "@/content/landing/hero";

const icons = { file: FileContent, security: ShieldCheck, layers: Layers3, refresh: Refresh2, audit: History };

/** Home hero: promise, two CTAs, the multi entity workspace panel and a quiet trust row. Layout from enterprise-hero. */
export function HomeHero({ content = heroContent, trust = trustItems }: { content?: HeroContent; trust?: typeof trustItems }) {
  const { badge, title, description, primaryCta, secondaryCta, panel } = content;
  return (
    <div className="grid-section border-grid-border relative overflow-clip border-b px-4 [.grid-section_~_&]:border-t-0">
      <div className="max-w-grid-width border-grid-border relative z-0 mx-auto pt-16 text-center sm:pt-24">
        <div className="border-grid-border pointer-events-none absolute inset-0 border-x [mask-image:linear-gradient(transparent,black_50%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[560px] overflow-hidden">
          <div className="absolute -left-1/4 top-0 h-full w-[150%] opacity-15">
            <div className="size-full bg-[linear-gradient(90deg,#7B57BE,#EAD537)] [mask-image:linear-gradient(transparent_15%,black_60%,transparent)]" />
          </div>
        </div>
        <div className="relative mx-auto max-w-2xl px-4">
          <SlideUp className="mx-auto flex w-fit items-center gap-2 rounded-full border border-neutral-200 bg-white/60 px-3 py-1.5 text-xs font-medium leading-tight text-neutral-600">
            <span className="size-1.5 rounded-full bg-green-500" />
            {badge}
          </SlideUp>
          <SlideUp offset={20}>
            <h1 className="font-display mt-6 text-balance text-4xl font-medium text-neutral-900 sm:text-6xl sm:leading-[1.1]">{title}</h1>
          </SlideUp>
          <SlideUp delay={150}>
            <p className="mx-auto mt-6 max-w-xl text-pretty text-lg text-neutral-600 sm:text-xl">{description}</p>
          </SlideUp>
          <SlideUp delay={300} className="mt-10 flex flex-wrap justify-center gap-3">
            <MarketingButton className="mx-0" href={primaryCta.href}>
              {primaryCta.label}
            </MarketingButton>
            <MarketingButton variant="secondary" className="mx-0" href={secondaryCta.href}>
              {secondaryCta.label}
            </MarketingButton>
          </SlideUp>
        </div>
        <SlideUp delay={450} offset={20} className="relative mx-auto mt-16 w-full max-w-screen-md px-4">
          <div className="relative rounded-2xl [mask-image:linear-gradient(black_60%,transparent_98%)]">
            <div className="overflow-hidden rounded-2xl border border-white bg-white/30 p-3 sm:aspect-[2079/1080]">
              <div className="flex size-full flex-col rounded-lg border border-neutral-200 bg-white text-left shadow-sm">
                <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3">
                  <KomputyLogo className="[&_svg]:size-6" />
                  <span className="hidden text-xs font-medium text-neutral-500 sm:inline">
                    {panel.title} &middot; {panel.caption}
                  </span>
                </div>
                <ul className="flex flex-1 flex-col justify-center divide-y divide-neutral-100 px-4">
                  {panel.rows.map((r, i) => (
                    <SlideUp
                      key={r.label}
                      delay={700 + i * 120}
                      offset={6}
                      className="flex items-center gap-3 py-2.5 sm:py-3"
                    >
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-[11px] font-semibold text-neutral-700">
                        {r.initials}
                      </span>
                      <span className="min-w-0 truncate text-xs font-semibold text-neutral-800 sm:text-sm">{r.label}</span>
                      <span className="hidden min-w-0 truncate text-xs text-neutral-500 sm:block">{r.detail}</span>
                      <span className="ml-auto shrink-0 rounded-md bg-neutral-800 px-2.5 py-1 text-[11px] font-medium text-white">{r.badge}</span>
                    </SlideUp>
                  ))}
                </ul>
              </div>
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-2xl p-px [background:linear-gradient(to_bottom,#fff,transparent)] [mask-clip:content-box,border-box] [mask-composite:exclude] [mask-image:linear-gradient(#000_0_0),linear-gradient(#000_0_0)]"
            />
          </div>
        </SlideUp>
        <SlideUp delay={600} className="relative border-grid-border border-t">
          <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 px-4 py-6">
            {trust.map(({ icon, label }) => {
              const Icon = icons[icon];
              return (
                <li key={label} className="flex items-center gap-2 text-[13px] font-medium text-neutral-500">
                  <Icon className="size-4 shrink-0 text-neutral-400" />
                  {label}
                </li>
              );
            })}
          </ul>
        </SlideUp>
      </div>
    </div>
  );
}
