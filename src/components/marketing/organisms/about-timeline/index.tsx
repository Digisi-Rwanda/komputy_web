"use client";

import { GridSection } from "@/components/marketing/atoms/grid-section";
import { aboutTimelineContent } from "@/content/pages/about";
import { cn } from "@/lib/utils";
import { useDragScroll } from "@/components/marketing/organisms/about-timeline/use-drag-scroll";
import { useEffect, useRef, useState } from "react";

export function AboutTimeline({
  content = aboutTimelineContent,
}: {
  content?: typeof aboutTimelineContent;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const update = () =>
      setEdges({
        start: el.scrollLeft <= 16,
        end: el.scrollLeft >= el.scrollWidth - el.clientWidth - 16,
      });
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  useDragScroll(scroller);

  const last = content.items.length - 1;

  return (
    <GridSection className="border-y border-neutral-150" id="timeline">
      <div className="relative z-0 mx-auto max-w-grid-width border-x border-neutral-150 pb-10 pt-16">
        <div className="grid grid-cols-1 gap-x-24 gap-y-6 px-5 pb-5 lg:grid-cols-2">
          <h2 className="max-w-[472px] text-3xl font-medium tracking-[-0.02em] text-neutral-900">
            {content.title[0]}
            <br />
            {content.title[1]}
          </h2>
          <p className="max-w-[472px] text-pretty text-lg leading-7 tracking-[-0.02em] text-neutral-500">
            {content.description}
          </p>
        </div>
        <div className="relative left-1/2 w-screen -translate-x-1/2 [--timeline-inset:calc((100vw_-_min(theme(spacing.grid-width),100vw_-_2rem))/2_+_1.25rem)] md:[--timeline-inset:calc((100vw_-_min(theme(spacing.grid-width),100vw_-_2rem))/2_+_2rem)]">
          <div
            ref={scroller}
            className="w-full max-w-[100vw] scroll-smooth [overscroll-behavior-x:contain] flex snap-x snap-mandatory scroll-pl-[var(--timeline-inset)] overflow-x-auto py-10 pl-[var(--timeline-inset)] pr-[var(--timeline-inset)] scrollbar-hide"
          >
            <div className="relative flex shrink-0">
              <div
                aria-hidden="true"
                className="absolute -inset-y-10 inset-x-0 bg-white/50 backdrop-blur-sm [mask-image:linear-gradient(to_bottom,transparent,black_2.5rem,black_calc(100%-2.5rem),transparent)]"
              />
              {content.items.map((item, i) => {
                return (
                  <div
                    key={item.text}
                    className="relative flex w-[300px] shrink-0 snap-start flex-col gap-6 md:w-[380px]"
                  >
                    <div className="flex h-[38px] w-full items-center">
                      {item.year && (
                        <div className="rounded-full border border-neutral-200 px-4 py-2">
                          <p className="whitespace-nowrap text-sm leading-5 tracking-[-0.02em] text-neutral-800">
                            {item.year}
                          </p>
                        </div>
                      )}
                      <div
                        className={cn(
                          "h-px flex-1",
                          i === last
                            ? "bg-gradient-to-r from-neutral-150 to-white"
                            : "bg-neutral-150",
                        )}
                      />
                    </div>
                    <a
                      className="group flex flex-col gap-6 pr-10"
                      href={item.href}
                    >
                      <div className="relative aspect-[3600/1890] w-full overflow-hidden rounded-lg transition-shadow duration-100 group-hover:shadow-sm">
                        <div className="absolute inset-0 flex size-full items-end bg-gradient-to-br from-neutral-100 via-neutral-50 to-violet-100 p-5">
                          <span className="text-xl font-medium tracking-[-0.02em] text-neutral-700">{item.tag}</span>
                        </div>
                        <div className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-black/5" />
                      </div>
                      <p className="text-sm leading-5 tracking-[-0.02em] text-neutral-500 transition-colors duration-100 group-hover:text-neutral-800">
                        {item.text}
                      </p>
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-y-0 left-0 w-[max(4rem,50%_-_540px)] bg-[linear-gradient(to_left,rgba(255,255,255,0),white_min(318px,100%))] transition-opacity duration-200",
              edges.start ? "opacity-0" : "opacity-100",
            )}
          />
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-y-0 right-0 w-[max(4rem,50%_-_540px)] bg-[linear-gradient(to_right,rgba(255,255,255,0),white_min(318px,100%))] transition-opacity duration-200",
              edges.end ? "opacity-0" : "opacity-100",
            )}
          />
        </div>
      </div>
    </GridSection>
  );
}
