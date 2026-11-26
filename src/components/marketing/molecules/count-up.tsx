"use client";

import { useInViewport } from "@/hooks/use-in-viewport";
import { cn } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";

/**
 * Linear counter that ticks from `start` to `value` every `interval` ms over ~`duration` ms,
 * starting the first time it scrolls into view (dub.co's stat counter).
 */
export function CountUp({
  value,
  className,
  reverse = false,
  start = reverse ? 1000 : 0,
  interval = 10,
  duration = 800,
  numberFormatOptions = {},
  suffix,
}: {
  value: number;
  className?: string;
  reverse?: boolean;
  start?: number;
  interval?: number;
  duration?: number;
  numberFormatOptions?: Intl.NumberFormatOptions;
  suffix?: string;
}) {
  const [current, setCurrent] = useState(start);
  const step = Math.max(1, Math.floor(Math.abs(start - value) / (duration / interval)));
  const ref = useRef<HTMLParagraphElement>(null);
  const inView = useInViewport(ref);
  // Once started, keep counting even if scrolled away (like the site).
  const [started, setStarted] = useState(false);
  useEffect(() => {
    if (inView) setStarted(true);
  }, [inView]);

  useEffect(() => {
    if (!started) return;
    const t = setInterval(() => {
      setCurrent((c) => {
        const next = reverse ? c - step : c + step;
        if (reverse ? next <= value : next >= value) {
          clearInterval(t);
          return value;
        }
        return next;
      });
    }, interval);
    return () => clearInterval(t);
  }, [started, reverse, step, value, interval]);

  return (
    <p ref={ref} className={cn(className)}>
      {Intl.NumberFormat(undefined, numberFormatOptions).format(current)}
      {suffix}
    </p>
  );
}

/** Uppercase label over an orange mono CountUp, as in "Built to scale". */
export function StatCounter({
  label,
  value,
  duration = 1000,
  numberFormatOptions,
  suffix,
}: {
  label: string;
  value: number;
  duration?: number;
  numberFormatOptions?: Intl.NumberFormatOptions;
  suffix?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center space-y-2 md:items-start">
      <span className="text-sm uppercase text-neutral-500">{label}</span>
      <CountUp value={value} duration={duration} numberFormatOptions={numberFormatOptions} suffix={suffix} className="font-mono text-2xl font-medium text-brand-700" />
    </div>
  );
}
