"use client";

import { formatAmount } from "@/lib/format-amount";
import { useEffect, useRef, useState } from "react";

/**
 * Counts up to `value` once, the first time it scrolls into view (600ms, ease-out). Renders the final value on the
 * server, without JS and for reduced motion; tabular digits keep the width steady while it runs.
 */
export function CountUp({
  value,
  currency = "",
  decimals = 0,
  className,
}: {
  value: number;
  currency?: string;
  decimals?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / 600);
          setShown(value * (1 - (1 - t) ** 3));
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value]);

  return (
    <span
      ref={ref}
      className={className}
      style={{ fontVariantNumeric: "tabular-nums" }}
    >
      {formatAmount(shown, currency, decimals)}
    </span>
  );
}
