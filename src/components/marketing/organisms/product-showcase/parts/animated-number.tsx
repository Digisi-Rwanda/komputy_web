"use client";

import { animate, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

/** Counts from 0 to `value` whenever `run` turns true; shows 0 while `run` is false. */
export function AnimatedNumber({
  value,
  run,
  format = (v) => Math.round(v).toLocaleString("en-US"),
  duration = 1.2,
}: {
  value: number;
  run: boolean;
  format?: (v: number) => string;
  duration?: number;
}) {
  const reduced = useReducedMotion();
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) return void setV(0);
    if (reduced) return void setV(value);
    const c = animate(0, value, { duration, ease: [0.22, 1, 0.36, 1], onUpdate: setV });
    return () => c.stop();
  }, [run, value, duration, reduced]);
  return <span className="tabular-nums">{format(v)}</span>;
}
