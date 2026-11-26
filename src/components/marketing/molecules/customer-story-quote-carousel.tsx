"use client";

import {
  StoryQuoteBody,
  storyQuoteCardClassName,
} from "@/components/marketing/molecules/customer-story-quote";
import type { StoryQuote } from "@/content/pages/customer-stories";
import { cn } from "@/lib/utils";
import { DotPager } from "@/components/marketing/molecules/customer-story-dot-pager";
import { useReducedMotion } from "motion/react";
import { useState } from "react";

/** Quote slideshow: stacked quotes cross-fade; the active dot fills over `interval` ms, then advances. */
export function StoryQuoteCarousel({ quotes, interval = 5000 }: { quotes: StoryQuote[]; interval?: number }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  return (
    <div className={storyQuoteCardClassName}>
      <div className="grid">
        {quotes.map((q, i) => (
          <div
            key={q.name}
            inert={i !== active || undefined}
            className={cn("col-start-1 row-start-1 transition-opacity duration-300", i !== active && "opacity-0")}
          >
            <div className="mt-0 flex flex-col gap-6 rounded-xl border-0 border-neutral-300 bg-transparent p-0 shadow-none">
              <StoryQuoteBody quote={q} />
            </div>
          </div>
        ))}
      </div>
      {quotes.length > 1 && (
        <DotPager
          variant="light"
          count={quotes.length}
          activeIndex={active}
          paused={paused}
          autoplayRunning={!paused && !reduced}
          interval={interval}
          shouldReduceMotion={reduced}
          tablistLabel="Quotes"
          getTabLabel={(i) => `Show quote ${i + 1}`}
          onSelect={(i) => {
            setPaused(true);
            setActive(i);
          }}
          onAutoAdvance={setActive}
          onTogglePause={() => setPaused((p) => !p)}
        />
      )}
    </div>
  );
}
