"use client";
import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, useGSAP, REDUCED, EASE_OUT } from "@/lib/gsap";

type Props = {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  /** animate direct children one after another instead of the wrapper */
  stagger?: number;
  delay?: number;
  y?: number;
};

/** Fades content up once when it scrolls into view (Brik "follow-rise"). */
export function Reveal({ children, as: Tag = "div", className, stagger, delay = 0, y = 24 }: Props) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`not ${REDUCED}`, () => {
        const targets = stagger ? Array.from(ref.current!.children) : ref.current;
        gsap.from(targets, {
          autoAlpha: 0,
          y,
          duration: 0.9,
          ease: EASE_OUT,
          delay,
          stagger: stagger ?? 0,
          scrollTrigger: { trigger: ref.current, start: "top 88%", once: true },
        });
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
