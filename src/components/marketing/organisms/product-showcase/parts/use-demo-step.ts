"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

/**
 * Drives a demo timeline: while `active`, counts 0..steps every `interval` ms, holds the
 * final state for `hold` ms, then loops. Restarts on activation; reduced motion jumps to the end.
 */
export function useDemoStep(active: boolean, steps: number, interval = 700, hold = 3500) {
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (reduced) return void setStep(steps);
    if (!active) return;
    setStep(0);
    let s = 0;
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      s = s >= steps ? 0 : s + 1;
      setStep(s);
      t = setTimeout(tick, s >= steps ? hold : interval);
    };
    t = setTimeout(tick, interval);
    return () => clearTimeout(t);
  }, [active, steps, interval, hold, reduced]);

  return step;
}
