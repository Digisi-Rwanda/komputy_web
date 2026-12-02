"use client";

import { SiteContainer } from "@/components/marketing/atoms/site-container";
import { SlideUp } from "@/components/marketing/atoms/slide-up";
import { StepVisual } from "@/components/marketing/molecules/step-visuals";
import {
  howItWorksContent,
  type HowItWorksContent,
} from "@/content/landing/how-it-works";
import { cn } from "@/lib/utils";
import { ArrowLeft, ArrowRight, Workflow } from "lucide-react";
import { useScrollRow } from "@/lib/use-scroll-row";
import { useEffect, useRef, useState } from "react";

/**
 * "How it works": centred header, then the steps as cards (screen on a mint stage, "Step n", title, text). Three fit
 * on desktop, two on tablets, one and a bit on phones; when there are more than fit, the row scrolls sideways with
 * snap and arrow buttons appear. On wide, tall screens the row is pinned and slides with the page scroll instead.
 */
export function HowItWorks({
  content = howItWorksContent,
}: {
  content?: HowItWorksContent;
}) {
  const { row, edge, scroll, overflow } = useScrollRow<HTMLOListElement>();
  const track = useRef<HTMLDivElement>(null);
  const stick = useRef<HTMLDivElement>(null);
  /** Track height while pinned (wide, tall screens with cards off screen), else null. */
  const [pin, setPin] = useState<number | null>(null);

  // Pinned: the cards stick while vertical scroll through the track slides the row (2px of scroll per 1px of slide), revealing the last card,
  // then the page moves on to the next section.
  useEffect(() => {
    const el = row.current;
    const st = stick.current;
    if (!el || !st) return;
    const mq = window.matchMedia("(min-width: 1024px) and (min-height: 700px)");
    const measure = () => {
      const dist = el.scrollWidth - el.clientWidth;
      setPin(mq.matches && dist > 0 ? st.offsetHeight + dist * 2 : null);
    };
    let raf = 0;
    const onScroll = () => {
      raf ||= requestAnimationFrame(() => {
        raf = 0;
        const tr = track.current;
        if (!tr || !mq.matches) return;
        const range = tr.offsetHeight - st.offsetHeight;
        const top = parseFloat(getComputedStyle(st).top) || 0;
        const p = Math.min(
          1,
          Math.max(0, (top - tr.getBoundingClientRect().top) / range),
        );
        el.scrollLeft = p * (el.scrollWidth - el.clientWidth);
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    mq.addEventListener("change", measure);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      ro.disconnect();
      mq.removeEventListener("change", measure);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);


  return (
    <section
      id="how-it-works"
      className="relative z-10 -mt-[clamp(24px,3vw,40px)] rounded-t-[clamp(24px,3vw,40px)] bg-mint-250 shadow-[0_-16px_40px_-28px_rgba(11,45,77,0.3)]"
    >
      <SiteContainer className="py-[clamp(4rem,8vw,8rem)]">
        <SlideUp className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-pure-white px-4 py-1.5 text-sm font-medium text-navy-800 ring-1 ring-brand-600/15">
            <Workflow className="size-4 text-brand-600" />
            {content.label}
          </span>
          <h2 className="font-display mt-6 text-balance text-[clamp(2rem,1.2rem+2.2vw,3.5rem)] font-medium leading-[1.06] tracking-[-0.02em] text-navy-900">
            {content.title}
          </h2>
          <p className="mt-5 max-w-[42rem] text-pretty text-[clamp(1rem,0.95rem+0.25vw,1.2rem)] leading-relaxed text-navy-600">
            {content.description}
          </p>
        </SlideUp>

        <div ref={track} style={pin ? { height: pin } : undefined}>
          <div
            ref={stick}
            className={cn(pin && "sticky top-[max(6rem,calc(50svh-17rem))]")}
          >
            <div
              className={cn(
                "mt-[clamp(2.5rem,4vw,4rem)] flex justify-end gap-2",
                (!overflow || pin) && "hidden",
              )}
            >
              {([-1, 1] as const).map((d) => {
                const Icon = d < 0 ? ArrowLeft : ArrowRight;
                return (
                  <button
                    key={d}
                    type="button"
                    aria-label={d < 0 ? "Previous steps" : "Next steps"}
                    aria-controls="how-it-works-steps"
                    disabled={d < 0 ? edge.start : edge.end}
                    onClick={() => scroll(d)}
                    className="flex size-11 items-center justify-center rounded-full bg-pure-white text-navy-900 ring-1 ring-navy-900/10 transition-colors hover:bg-navy-900 hover:text-pure-white disabled:pointer-events-none disabled:opacity-35"
                  >
                    <Icon className="size-4" />
                  </button>
                );
              })}
            </div>

            <ol
              id="how-it-works-steps"
              ref={row}
              className={cn(
                "-mx-[clamp(1rem,4vw,5rem)] flex snap-x snap-mandatory scroll-px-[clamp(1rem,4vw,5rem)] gap-6 overflow-x-auto px-[clamp(1rem,4vw,5rem)] pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
                overflow && !pin ? "mt-5" : "mt-[clamp(2.5rem,4vw,4rem)]",
                pin && "snap-none",
              )}
            >
              {content.steps.map((s, i) => (
                <li
                  key={s.id}
                  className="w-[85%] shrink-0 snap-start sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]"
                >
                  <SlideUp delay={i * 80}>
                    <div
                      aria-hidden
                      className="flex aspect-[5/4] items-center justify-center rounded-[28px] bg-pure-white/70 p-[clamp(1.25rem,3vw,2.5rem)] ring-1 ring-navy-900/[0.05]"
                    >
                      <StepVisual step={s.id} />
                    </div>
                    <p className="mt-6 text-sm font-semibold text-navy-900">
                      Step {s.n}
                    </p>
                    <h3 className="mt-2 text-[clamp(1.25rem,1.05rem+0.5vw,1.6rem)] font-medium tracking-tight text-navy-900">
                      {s.title}
                    </h3>
                    <p className="mt-3 max-w-[38ch] text-pretty text-[15px] leading-relaxed text-navy-600">
                      {s.description}
                    </p>
                  </SlideUp>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </SiteContainer>
    </section>
  );
}
