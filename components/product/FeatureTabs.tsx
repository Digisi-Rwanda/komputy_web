"use client";
import { useId, useRef, useState } from "react";
import { gsap, useGSAP, REDUCED, EASE_OUT } from "@/lib/gsap";
import { cn } from "@/lib/cn";

type Item = { title: string; text: string; icon: React.ReactNode };

/** Feature list as tabs (arrow keys move between them); the panel on the right swaps the product UI. */
export function FeatureTabs({
  items,
  panels,
  stat,
}: {
  items: Item[];
  panels: React.ReactNode[];
  stat: { value: string; label: string };
}) {
  const [i, setI] = useState(0);
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        `not ${REDUCED}`,
        () =>
          void gsap.from(panel.current, {
            autoAlpha: 0,
            y: 16,
            duration: 0.6,
            ease: EASE_OUT,
          }),
      );
    },
    { dependencies: [i], scope: panel },
  );

  const key = (e: React.KeyboardEvent, k: number) => {
    const d =
      e.key === "ArrowDown" || e.key === "ArrowRight"
        ? 1
        : e.key === "ArrowUp" || e.key === "ArrowLeft"
          ? -1
          : 0;
    if (!d) return;
    e.preventDefault();
    const n = (k + d + items.length) % items.length;
    setI(n);
    tabs.current[n]?.focus();
  };

  return (
    <div className="mt-16 grid gap-12 lg:grid-cols-12 lg:gap-10">
      <div className="flex flex-col lg:col-span-5">
        <div
          role="tablist"
          aria-orientation="vertical"
          aria-label="Features"
          className="flex flex-col"
        >
          {items.map((it, k) => {
            const on = k === i;
            return (
              <button
                key={it.title}
                ref={(el) => void (tabs.current[k] = el)}
                id={`${id}-t${k}`}
                role="tab"
                type="button"
                aria-selected={on}
                aria-controls={`${id}-p`}
                tabIndex={on ? 0 : -1}
                onClick={() => setI(k)}
                onKeyDown={(e) => key(e, k)}
                className={cn(
                  "flex items-start gap-5 border-b border-l-2 px-5 py-5 text-left transition-colors duration-300",
                  on
                    ? "border-b-line-blue border-l-blue bg-wash"
                    : "border-b-line border-l-transparent hover:bg-gutter",
                )}
              >
                <span
                  className={cn(
                    "inline-flex size-11 shrink-0 items-center justify-center border",
                    on
                      ? "border-line-blue bg-white text-blue"
                      : "border-transparent text-ink",
                  )}
                >
                  {it.icon}
                </span>
                <span className="pt-2.5">
                  <span className="block font-display text-h3">{it.title}</span>
                  <span
                    className={cn(
                      "grid transition-[grid-template-rows] duration-500 ease-out-expo",
                      on ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                    )}
                  >
                    <span className="overflow-hidden">
                      <span className="block max-w-[42ch] pt-2 text-[0.95rem] text-ink-2">
                        {it.text}
                      </span>
                    </span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-14 lg:mt-auto lg:pt-16">
          <p className="font-display text-[clamp(3rem,5.5vw,5rem)] leading-none tracking-[-0.05em]">
            {stat.value}
          </p>
          <p className="mt-3 font-mono text-tag uppercase">{stat.label}</p>
        </div>
      </div>
      <div
        ref={panel}
        id={`${id}-p`}
        role="tabpanel"
        aria-labelledby={`${id}-t${i}`}
        className="min-w-0 lg:col-span-7"
      >
        {panels[i]}
      </div>
    </div>
  );
}
