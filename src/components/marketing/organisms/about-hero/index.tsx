"use client";

import { GridSection } from "@/components/marketing/atoms/grid-section";
import { aboutHeroContent } from "@/content/pages/about";
import { cn } from "@/lib/utils";
import { useState, type CSSProperties } from "react";

// Mobile fan-stack slots: front, back-left, back-right.
const SLOTS = [
  {
    z: 30,
    x: "0px",
    y: "0px",
    r: "0deg",
    shadow: "max-md:shadow-[0_9px_13px_rgba(0,0,0,0.23)]",
  },
  {
    z: 20,
    x: "-16px",
    y: "0px",
    r: "-4deg",
    shadow: "max-md:shadow-[0_9px_13px_rgba(0,0,0,0.1)]",
  },
  {
    z: 10,
    x: "16px",
    y: "8px",
    r: "3.3deg",
    shadow: "max-md:shadow-[0_9px_13px_rgba(0,0,0,0.1)]",
  },
];

const CARD =
  "overflow-hidden rounded-xl max-md:z-[var(--stack-z)] max-md:[transform:translate(var(--fan-x),var(--fan-y))_rotate(var(--fan-rotate))] motion-reduce:transition-none max-md:motion-safe:transition-[transform,box-shadow] max-md:motion-safe:duration-500 max-md:motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)]";

export function AboutHero({
  content = aboutHeroContent,
}: {
  content?: typeof aboutHeroContent;
}) {
  const [step, setStep] = useState(0);
  const n = content.photos.length;

  const card = (i: number, className: string) => {
    const slot = SLOTS[(i - step + n) % n] ?? SLOTS[0];
    const photo = content.photos[i];
    return (
      <div
        key={i}
        className={cn(CARD, slot.shadow, className)}
        style={
          {
            "--stack-z": slot.z,
            "--fan-x": slot.x,
            "--fan-y": slot.y,
            "--fan-rotate": slot.r,
          } as CSSProperties
        }
      >
        <div
          role="img"
          aria-label={photo.alt}
          className="absolute inset-0 flex size-full items-end bg-gradient-to-br from-neutral-100 via-neutral-50 to-violet-100 p-5"
        >
          <span className="text-2xl font-medium tracking-[-0.02em] text-neutral-700">{photo.label}</span>
        </div>
        <div className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-black/5" />
      </div>
    );
  };

  return (
    <GridSection className="border-b border-neutral-150">
      <div className="relative z-0 mx-auto max-w-grid-width border-grid-border px-5 pb-10 pt-16 sm:pt-20">
        <div className="pointer-events-none absolute inset-0 border-x border-neutral-150 [mask-image:linear-gradient(transparent,black)]" />
        <div className="flex max-w-[700px] flex-col gap-2">
          <h1 className="max-w-[660px] animate-slide-up-fade text-balance text-[32px] font-medium leading-[1.2] tracking-[-0.03em] text-neutral-900 [--offset:10px] [animation-duration:1s] [animation-fill-mode:both] motion-reduce:animate-fade-in sm:text-[40px]">
            {content.title}
          </h1>
          <p className="max-w-[420px] animate-slide-up-fade text-pretty text-base tracking-[-0.02em] text-neutral-600 [--offset:10px] [animation-delay:100ms] [animation-duration:1s] [animation-fill-mode:both] motion-reduce:animate-fade-in">
            {content.description}
          </p>
        </div>
        <div className="relative mt-10 animate-slide-up-fade [--offset:10px] [animation-delay:200ms] [animation-duration:1s] [animation-fill-mode:both] motion-reduce:animate-fade-in md:flex md:gap-5">
          {card(
            0,
            "relative mx-[15px] aspect-[323/220] md:mx-0 md:aspect-[776/520] md:flex-1"
          )}
          <div className="absolute inset-x-[15px] inset-y-0 md:static md:flex md:w-[34.7%] md:shrink-0 md:flex-col md:gap-5">
            {content.photos.slice(1).map((_, j) =>
              card(
                  j + 1,
                  "max-md:motion-safe:animate-fan-out absolute inset-0 md:relative md:min-h-0 md:flex-1"
                ),
            )}
          </div>
          <button
            type="button"
            aria-label={content.nextPhotoLabel}
            onClick={() => setStep((s) => (s + 1) % n)}
            className="absolute inset-x-[15px] inset-y-0 z-40 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 md:hidden"
          />
        </div>
      </div>
    </GridSection>
  );
}
