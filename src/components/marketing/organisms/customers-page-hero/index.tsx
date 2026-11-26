"use client";

import {
  GridColumn,
  GridSection,
} from "@/components/marketing/atoms/grid-section";
import { MarketingButton } from "@/components/marketing/atoms/marketing-button";
import { FeaturedStoryCard } from "@/components/marketing/molecules/featured-story-card";
import { customersHeroContent } from "@/content/pages/customers";
import { useEffect, useState } from "react";

const enter =
  "animate-slide-up-fade motion-reduce:animate-fade-in [animation-duration:1s] [animation-fill-mode:both]";

export function CustomersPageHero({
  content = customersHeroContent,
}: {
  content?: typeof customersHeroContent;
}) {
  const stories = content.stories;
  const [active, setActive] = useState(0);
  const [autoplay, setAutoplay] = useState(true);

  // Desktop-only auto-advance; stops for good once the user hovers or clicks a card.
  useEffect(() => {
    if (!autoplay) return;
    const mq = window.matchMedia("(min-width: 768px)");
    let id: ReturnType<typeof setInterval> | undefined;
    const sync = () => {
      clearInterval(id);
      id = mq.matches
        ? setInterval(() => setActive((i) => (i + 1) % stories.length), 4500)
        : undefined;
    };
    sync();
    mq.addEventListener("change", sync);
    return () => {
      clearInterval(id);
      mq.removeEventListener("change", sync);
    };
  }, [autoplay, stories.length]);

  return (
    <div className="w-full overflow-hidden">
      <GridSection className="border-b">
        <GridColumn className="bg-white py-16 sm:pb-6">
          <div className="pointer-events-none absolute inset-0 border-x border-grid-border [mask-image:linear-gradient(transparent,black)]" />
          <div className="max-w-2xl px-4 sm:px-6">
            <div className="relative flex w-full max-w-lg flex-col">
              <h1
                className={`mt-5 text-left font-display text-4xl font-medium text-neutral-900 [--offset:20px] sm:text-5xl sm:leading-[1.15] ${enter}`}
              >
                {content.title}
              </h1>
              <p
                className={`mt-6 text-base text-neutral-500 [--offset:10px] [animation-delay:100ms] sm:text-lg ${enter}`}
              >
                {content.description}
              </p>
            </div>
            <div
              className={`relative mt-6 flex w-fit flex-wrap gap-2 whitespace-nowrap [--offset:5px] [animation-delay:200ms] ${enter}`}
            >
              <MarketingButton
                className="mx-[unset] rounded-lg"
                href={content.primaryCta.href}
              >
                {content.primaryCta.label}
              </MarketingButton>
              <MarketingButton
                variant="secondary"
                className="mx-[unset] rounded-lg"
                href={content.secondaryCta.href}
              >
                {content.secondaryCta.label}
              </MarketingButton>
            </div>
          </div>
          <div className="mt-12 px-4 sm:px-6">
            <div
              className={`hidden h-[480px] gap-4 [--offset:10px] [animation-delay:300ms] md:flex ${enter}`}
            >
              {stories.map((s, i) => (
                <FeaturedStoryCard
                  key={s.name}
                  story={s}
                  expanded={i === active}
                  distance={Math.abs(i - active)}
                  onExpand={() => setActive(i)}
                  onInteract={() => setAutoplay(false)}
                />
              ))}
            </div>
            <div
              className={`relative -mx-4 [--offset:10px] [animation-delay:300ms] sm:-mx-10 md:hidden ${enter}`}
            >
              <div className="flex h-[480px] snap-x snap-mandatory gap-4 overflow-x-auto px-4 scrollbar-hide sm:px-10">
                {stories.map((s) => (
                  <div
                    key={s.name}
                    className="h-full w-[calc(100%-1.5rem)] shrink-0 snap-center sm:w-full"
                  >
                    <FeaturedStoryCard story={s} expanded />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </GridColumn>
      </GridSection>
    </div>
  );
}
