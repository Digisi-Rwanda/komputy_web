"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Horizontal scroll row with arrow buttons: tracks whether the row is at its start / end (for disabling arrows) and
 * scrolls by one card (first child width + gap). Smooth unless the user prefers reduced motion.
 */
export function useScrollRow<T extends HTMLElement>(gap = 24) {
  const row = useRef<T>(null);
  const [edge, setEdge] = useState({ start: true, end: true });

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const sync = () =>
      setEdge({
        start: el.scrollLeft <= 4,
        end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
      });
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    el.addEventListener("scroll", sync, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", sync);
    };
  }, []);

  const scroll = useCallback(
    (dir: 1 | -1) => {
      const el = row.current;
      const card = el?.firstElementChild as HTMLElement | null;
      if (!el || !card) return;
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)")
        .matches;
      el.scrollBy({
        left: dir * (card.offsetWidth + gap),
        behavior: smooth ? "smooth" : "auto",
      });
    },
    [gap],
  );

  return { row, edge, scroll, overflow: !(edge.start && edge.end) };
}
