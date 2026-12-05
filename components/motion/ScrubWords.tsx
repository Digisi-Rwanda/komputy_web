"use client";
import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, SplitText, useGSAP, REDUCED } from "@/lib/gsap";

/** Words go from faint to full ink as the heading scrolls through the viewport (Brik "stop at export" block). */
export function ScrubWords({ children, as: Tag = "h2", className }: { children: ReactNode; as?: ElementType; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`not ${REDUCED}`, () => {
        const split = SplitText.create(ref.current, { type: "words" });
        gsap.from(split.words, {
          opacity: 0.22,
          stagger: 0.1,
          ease: "none",
          scrollTrigger: { trigger: ref.current, start: "top 85%", end: "top 40%", scrub: 0.6 },
        });
        return () => split.revert();
      });
    },
    { scope: ref },
  );
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
