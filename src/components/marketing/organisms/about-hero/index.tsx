import { CountUp } from "@/components/marketing/atoms/count-up";
import { Eyebrow } from "@/components/marketing/atoms/eyebrow";
import { HeroRibbons } from "@/components/marketing/atoms/hero-ribbons";
import { MarketingButton } from "@/components/marketing/atoms/marketing-button";
import { SiteContainer } from "@/components/marketing/atoms/site-container";
import { SlideUp } from "@/components/marketing/atoms/slide-up";
import { aboutHeroContent } from "@/content/pages/about";
import { MapPin } from "lucide-react";
import Image from "next/image";

const button =
  "mx-0 h-12 w-full max-w-none px-7 text-center text-base sm:w-auto sm:max-w-fit";

/**
 * About hero: full-bleed mint band (nav floats over it) with faint ribbons, story on the left, a two-photo collage on
 * the right, then a white facts card hanging over the fade into the values band.
 */
export function AboutHero({
  content = aboutHeroContent,
}: {
  content?: typeof aboutHeroContent;
}) {
  const { label, title, story, primary, secondary, photos, chip, facts } =
    content;
  return (
    <section className="relative isolate overflow-hidden bg-mint-400 pt-28 sm:pt-32 lg:pt-36">
      <HeroRibbons className="absolute bottom-0 right-0 -z-10 h-[70%] w-full opacity-60 [mask-image:linear-gradient(to_bottom,transparent,black_40%,black_70%,transparent)] lg:h-full lg:w-[70%] lg:[mask-image:linear-gradient(to_bottom,black_60%,transparent),linear-gradient(to_right,transparent,black_35%)] lg:[mask-composite:intersect]" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[260px] bg-gradient-to-b from-mint-250/0 to-mint-250"
      />

      <SiteContainer className="grid grid-cols-1 items-center gap-x-[clamp(2.5rem,5vw,6rem)] gap-y-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SlideUp>
            <span className="inline-flex items-center rounded-full bg-pure-white/80 px-4 py-1.5 text-[13px] font-semibold text-navy-900 shadow-[0_6px_20px_-12px_rgba(11,45,77,0.4)] ring-1 ring-navy-900/5 backdrop-blur">
              {label}
            </span>
          </SlideUp>
          <SlideUp offset={20}>
            <h1 className="font-display mt-6 max-w-[16ch] text-balance text-[clamp(2.5rem,1.4rem+3.4vw,5rem)] font-medium leading-[1.04] tracking-[-0.025em] text-navy-900">
              {title}
            </h1>
          </SlideUp>
          <SlideUp delay={150} className="mt-7 max-w-[38rem] space-y-4">
            {story.map((p) => (
              <p
                key={p}
                className="text-pretty text-[clamp(1.02rem,0.95rem+0.3vw,1.25rem)] leading-relaxed text-navy-700"
              >
                {p}
              </p>
            ))}
          </SlideUp>
          <SlideUp delay={250} className="mt-9 flex flex-col gap-3 sm:flex-row">
            <MarketingButton className={button} href={primary.href}>
              {primary.label}
            </MarketingButton>
            <MarketingButton
              variant="secondary"
              className={button}
              href={secondary.href}
            >
              {secondary.label}
            </MarketingButton>
          </SlideUp>
        </div>

        <SlideUp
          delay={200}
          className="relative mx-auto w-full max-w-[30rem] pb-10 pl-10 sm:pb-14 sm:pl-14 lg:col-span-5 lg:max-w-none"
        >
          <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] border-[6px] border-pure-white bg-mint-200 shadow-[0_30px_60px_-30px_rgba(11,45,77,0.45)]">
            <Image
              src={photos.main.src}
              alt={photos.main.alt}
              fill
              priority
              sizes="(min-width:1024px) 38vw, 90vw"
              className="object-cover"
            />
            <span className="absolute right-3 top-3 inline-flex max-w-[calc(100%-1.5rem)] items-center gap-1.5 rounded-full bg-pure-white/75 px-3 py-1.5 text-[12px] font-semibold text-navy-900 ring-1 ring-pure-white/60 backdrop-blur-md sm:right-4 sm:top-4 sm:text-[13px]">
              <MapPin className="size-3.5 shrink-0 text-brand-700" />
              {chip}
            </span>
          </div>
          <div className="absolute bottom-0 left-0 aspect-square w-[46%] overflow-hidden rounded-[24px] border-[6px] border-pure-white bg-mint-200 shadow-[0_24px_50px_-24px_rgba(11,45,77,0.5)]">
            <Image
              src={photos.detail.src}
              alt={photos.detail.alt}
              fill
              sizes="(min-width:1024px) 18vw, 45vw"
              className="object-cover"
            />
          </div>
        </SlideUp>
      </SiteContainer>

      <SiteContainer className="pb-[clamp(3rem,6vw,5rem)] pt-[clamp(3rem,6vw,5rem)]">
        <SlideUp delay={300}>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-8 rounded-[28px] bg-pure-white px-6 py-8 shadow-[0_24px_60px_-34px_rgba(11,45,77,0.4)] ring-1 ring-navy-900/5 sm:px-10 lg:grid-cols-4 lg:divide-x lg:divide-navy-900/10 lg:py-10">
            {facts.map((f) => (
              <div key={f.label} className="lg:px-8 lg:first:pl-0 lg:last:pr-0">
                <dt className="sr-only">{f.label}</dt>
                <dd className="flex flex-col gap-1.5">
                  <span className="font-display text-[clamp(2.25rem,1.6rem+2vw,3.5rem)] font-medium leading-none tracking-[-0.02em] text-navy-900">
                    <CountUp value={f.value} />
                    {f.suffix && (
                      <span className="text-brand-600">{f.suffix}</span>
                    )}
                  </span>
                  <span
                    aria-hidden
                    className="text-[14px] leading-snug text-navy-600 sm:text-[15px]"
                  >
                    {f.label}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </SlideUp>
      </SiteContainer>
    </section>
  );
}
