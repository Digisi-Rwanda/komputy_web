"use client";
import { useRef } from "react";
import { gsap, useGSAP, REDUCED } from "@/lib/gsap";
import { milestones } from "@/lib/content/about";

/** Milestones on a rule that draws in as it scrolls past; the last year is the open square "now". */
export function Timeline() {
  const ref = useRef<HTMLOListElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`not ${REDUCED}`, () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: "top 80%", end: "bottom 55%", scrub: 0.6 } });
        tl.from("[data-line]", { scaleX: 0, scaleY: 0, ease: "none" }).from("[data-node]", { autoAlpha: 0, y: 12, stagger: 0.15, ease: "none" }, 0);
      });
    },
    { scope: ref },
  );
  const last = milestones.length - 1;
  return (
    <ol ref={ref} className="relative mt-16 grid gap-10 md:grid-cols-5 md:gap-4">
      {/* rule: vertical on mobile, horizontal from md */}
      <span data-line aria-hidden className="absolute top-2 bottom-2 left-[5px] w-px origin-top bg-line-blue md:top-[46px] md:right-[10%] md:bottom-auto md:left-[10%] md:h-px md:w-auto md:origin-left" />
      {milestones.map((m, i) => (
        <li key={m.year} data-node className="relative pl-10 md:pl-0 md:text-center">
          <p className="font-mono text-tag text-blue md:text-[0.95rem]">{m.year}</p>
          <span
            aria-hidden
            className={`absolute top-1 left-0 block md:static md:mx-auto md:mt-4 ${i === last ? "size-[22px] -translate-x-[5px] border-2 border-coral bg-coral-wash md:translate-x-0" : "size-3 bg-blue"}`}
          />
          <h3 className="mt-2 font-display text-[1.1rem] tracking-[-0.03em] md:mt-6">{m.title}</h3>
          <p className="mt-1 text-[0.9rem] text-ink-2">{m.text}</p>
        </li>
      ))}
    </ol>
  );
}
