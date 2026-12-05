"use client";
import { useRef, type ReactNode } from "react";
import { gsap, SplitText, useGSAP, REDUCED, EASE_RISE } from "@/lib/gsap";

/** Each line slides up from behind a mask on load (Brik "hero-letter-rise", 1.25s). */
export function RiseLines({ children, className, delay = 0.15 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useGSAP(
    () => {
      gsap.set(ref.current, { autoAlpha: 1 });
      const mm = gsap.matchMedia();
      mm.add(`not ${REDUCED}`, () => {
        const split = SplitText.create(ref.current, { type: "lines", mask: "lines", linesClass: "pb-[0.08em]" });
        gsap.from(split.lines, { yPercent: 125, duration: 1.25, ease: EASE_RISE, stagger: 0.09, delay });
        return () => split.revert();
      });
    },
    { scope: ref },
  );
  return (
    <h1 ref={ref} className={`invisible ${className ?? ""}`}>
      {children}
    </h1>
  );
}
