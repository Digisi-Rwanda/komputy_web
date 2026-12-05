"use client";
import { useRef, type ReactNode } from "react";
import { gsap, SplitText, useGSAP, REDUCED, EASE_RISE } from "@/lib/gsap";

/** Masked line rise, triggered when scrolled into view (hero recipe reused for section headlines). */
export function RiseOnView({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`not ${REDUCED}`, () => {
        const split = SplitText.create(ref.current, { type: "lines", mask: "lines", linesClass: "pb-[0.08em]" });
        gsap.from(split.lines, { yPercent: 125, duration: 1.1, ease: EASE_RISE, stagger: 0.08, scrollTrigger: { trigger: ref.current, start: "top 85%", once: true } });
        return () => split.revert();
      });
    },
    { scope: ref },
  );
  return (
    <h2 ref={ref} className={className}>
      {children}
    </h2>
  );
}
