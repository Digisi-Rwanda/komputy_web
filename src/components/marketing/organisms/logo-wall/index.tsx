"use client";

import { QuoteCard } from "@/components/marketing/molecules/quote-card";
import {
  initials,
  logoWallContent,
  type LogoWallContent,
} from "@/content/landing/logo-wall";
import { cn } from "@/lib/utils";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { Fragment, useEffect, useState, type CSSProperties } from "react";

function useIsBelowMd() {
  const [below, setBelow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setBelow(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return below;
}

/**
 * Customer logo grid. Desktop shows all 12 (4 columns); below `md` it shows 6 cells and
 * flips between the two sets of 6 every `intervalMs`, paused while hovered.
 */
export function LogoWall({
  content = logoWallContent,
}: {
  content?: LogoWallContent;
}) {
  const { logos } = content;
  const isMobile = useIsBelowMd();
  const [tick, setTick] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!isMobile || paused) return;
    const id = setInterval(() => setTick((t) => t + 1), content.intervalMs);
    return () => clearInterval(id);
  }, [isMobile, paused, content.intervalMs]);

  return (
    <div className="grid-section border-grid-border relative overflow-clip border-y px-4 [.grid-section_~_&]:border-t-0">
      <div className="max-w-grid-width border-grid-border relative z-0 mx-auto border-x">
        {content.tagline && (
          <p className="text-balance border-b px-4 py-4 text-center text-sm font-medium leading-5 text-neutral-700 [border-color:inherit]">
            {content.tagline}{" "}
            <a
              href={content.viewAll.href}
              className="group ml-1 inline-flex items-center gap-0.5 whitespace-nowrap text-neutral-400 transition-colors hover:text-neutral-700"
            >
              {content.viewAll.label}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-chevron-right size-3.5 transition-transform group-hover:translate-x-0.5"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </a>
          </p>
        )}
        <TooltipPrimitive.Provider>
          <div
            className="grid grid-cols-2 [border-color:inherit] md:grid-cols-4"
            onPointerEnter={() => setPaused(true)}
            onPointerLeave={() => setPaused(false)}
          >
            {logos.map((logo, idx) => {
              const pos = idx % 6;
              const set = Math.floor(idx / 6);
              const visible = tick % 2 === set;
              const flipIn = tick > 0 && visible;
              const flipOut = tick > 0 && (tick - 1) % 2 === set && !visible;
              const hidden = isMobile && !visible;

              const cell = (
                <a
                  href={logo.path}
                  aria-label={`${logo.name} logo`}
                  aria-hidden={hidden || undefined}
                  // React 19 accepts boolean `inert`.
                  inert={hidden}
                  className={cn(
                    "group relative h-20 bg-white [border-color:inherit]",
                    "[grid-area:var(--row)/var(--col)] md:[grid-area:auto]",
                    set > 0 && "max-md:bg-transparent",
                    !visible && "max-md:pointer-events-none",
                    pos % 2 === 0 && "max-md:border-r",
                    pos < 4 && "max-md:border-b",
                    idx % 4 !== 3 && "md:border-r",
                    idx < logos.length - 4 && "md:border-b",
                  )}
                  style={
                    {
                      "--row": Math.floor(pos / 2) + 1,
                      "--col": (pos % 2) + 1,
                    } as CSSProperties
                  }
                >
                  <div className="absolute inset-x-4 top-1/2 mx-auto h-6 max-w-52 -translate-y-1/2">
                    <div
                      className={cn(
                        "relative size-full",
                        !visible &&
                          (flipOut
                            ? "max-md:motion-reduce:opacity-0"
                            : "max-md:opacity-0"),
                        flipIn &&
                          "max-md:animate-logo-flip-in max-md:motion-reduce:animate-none",
                        flipOut &&
                          "max-md:animate-logo-flip-out max-md:motion-reduce:animate-none",
                      )}
                      style={
                        flipIn
                          ? { animationDelay: `${75 * pos + 200}ms` }
                          : undefined
                      }
                    >
                      {/* Neutral wordmark: monogram + name (no real logos). */}
                      <span className="absolute inset-0 flex items-center justify-center gap-2 text-neutral-500 transition-colors group-hover:text-neutral-800">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-md border border-neutral-200 bg-neutral-50 text-[10px] font-semibold">
                          {initials(logo.name)}
                        </span>
                        <span className="truncate text-sm font-semibold tracking-tight">
                          {logo.name}
                        </span>
                      </span>
                    </div>
                  </div>
                  {logo.caseStudy && (
                    <span
                      className={cn(
                        "absolute bottom-0 right-0 flex h-4 items-center gap-0.5 border-l border-t bg-white px-1 text-[8px] font-medium uppercase leading-none text-neutral-500 transition-[color,opacity] [border-color:inherit] group-hover:text-neutral-800",
                        !visible && "max-md:opacity-0",
                      )}
                    >
                      {content.caseStudyLabel}
                    </span>
                  )}
                </a>
              );

              return (
                <Fragment key={logo.id}>
                  {logo.quote ? (
                    <TooltipPrimitive.Root
                      delayDuration={150}
                      disableHoverableContent
                      open={hidden ? false : undefined}
                    >
                      <TooltipPrimitive.Trigger asChild>
                        {cell}
                      </TooltipPrimitive.Trigger>
                      <TooltipPrimitive.Portal>
                        <TooltipPrimitive.Content
                          side="top"
                          sideOffset={8}
                          collisionPadding={16}
                          className="animate-quote-card-in data-[state=closed]:animate-quote-card-out pointer-events-none z-[99] origin-[var(--radix-tooltip-content-transform-origin)] will-change-[transform,opacity,filter] motion-reduce:!animate-none"
                        >
                          <QuoteCard {...logo.quote} />
                        </TooltipPrimitive.Content>
                      </TooltipPrimitive.Portal>
                    </TooltipPrimitive.Root>
                  ) : (
                    cell
                  )}
                </Fragment>
              );
            })}
          </div>
        </TooltipPrimitive.Provider>
      </div>
    </div>
  );
}
