"use client";

import { cn } from "@/lib/utils";
import { useInView } from "motion/react";
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { FeatureCard, type Feature } from "./feature-card";

export type FeatureSlide = Feature & {
  graphic: ReactNode | ((props: { isActive: boolean }) => ReactNode);
};

const INTERVAL = 5000;

/**
 * Graphic stage + row of FeatureCards. Autoplays every 5s while in view until a card is
 * clicked; slides enter/leave sideways by half their width.
 */
export function FeatureSlides({
  features,
  graphicContainerClassName,
  colorClassName = "text-orange-600",
}: {
  features: FeatureSlide[];
  graphicContainerClassName?: string;
  colorClassName?: string;
}) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const [{ current, previous }, setSlide] = useState({ current: 0, previous: 0 });
  const [autoplay, setAutoplay] = useState(true);

  useEffect(() => {
    if (!autoplay || !inView) return;
    const t = setInterval(() => setSlide((s) => ({ current: (s.current + 1) % features.length, previous: s.current })), INTERVAL);
    return () => clearInterval(t);
  }, [autoplay, inView, features.length]);

  return (
    <div ref={ref} className="flex flex-col">
      <div className={cn("flex h-[240px] grow items-center justify-center overflow-hidden px-4 sm:h-[440px] sm:px-8", graphicContainerClassName)}>
        <div className="relative size-full">
          {features.map(({ graphic }, i) => {
            const isActive = current === i;
            return (
              <div
                key={i}
                id={`${id}-panel-${i}`}
                role="tabpanel"
                aria-hidden={!isActive}
                data-current={isActive}
                style={{ "--direction": isActive ? Math.sign(previous - current) : Math.sign(i - current) } as CSSProperties}
                className="absolute inset-0 flex items-center justify-center transition-[opacity,transform] duration-300 data-[current=false]:pointer-events-none data-[current=false]:translate-x-[calc(var(--direction)*50%)] data-[current=false]:opacity-0"
              >
                <div className="relative size-full" role="presentation">
                  {typeof graphic === "function" ? graphic({ isActive }) : graphic}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div role="tablist" className="mx-auto grid w-full max-w-[800px] grid-cols-1 gap-x-10 gap-y-8 py-8 sm:grid-cols-3">
        {features.map((f, i) => (
          <FeatureCard
            key={f.name}
            feature={f}
            active={i === current}
            inView={inView}
            duration={autoplay ? INTERVAL / 1000 : 0}
            colorClassName={colorClassName}
            onSelect={() => {
              setSlide((s) => ({ current: i, previous: s.current }));
              setAutoplay(false);
            }}
          />
        ))}
      </div>
    </div>
  );
}
