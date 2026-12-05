"use client";
import { useRef } from "react";
import { gsap, useGSAP, REDUCED } from "@/lib/gsap";

/** Counts up to `value` once in view. Server-renders the final value so no-JS/reduced-motion is correct. */
export function Counter({ value, suffix = "", className }: { value: number; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const fmt = (n: number) => Math.round(n).toLocaleString("en-US") + suffix;
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(`not ${REDUCED}`, () => {
      const o = { n: 0 };
      ref.current!.textContent = fmt(0);
      gsap.to(o, {
        n: value,
        duration: 1.6,
        ease: "power3.out",
        onUpdate: () => void (ref.current!.textContent = fmt(o.n)),
        scrollTrigger: { trigger: ref.current, start: "top 90%", once: true },
      });
    });
  });
  return (
    <span ref={ref} className={`tabular-nums ${className ?? ""}`}>
      {fmt(value)}
    </span>
  );
}
