"use client";

import { cn } from "@/lib/utils";
import { forwardRef, useCallback, useEffect, useRef, useState, type HTMLAttributes } from "react";

const FADE_DISTANCE = 40;

/** Tracks how far a scroll container is from its top/bottom edges (0 to 1 each). */
export function useScrollFades<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T>(null);
  const [fades, setFades] = useState({ top: 0, bottom: 0 });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    const top = Math.min(el.scrollTop / FADE_DISTANCE, 1);
    const bottom = max <= 0 ? 0 : Math.min((max - el.scrollTop) / FADE_DISTANCE, 1);
    setFades((p) => (p.top === top && p.bottom === bottom ? p : { top, bottom }));
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, [update]);

  return { ref, fades };
}

/** Gradient overlays; place inside a `relative` parent of the scroll container. */
export function ScrollFades({ fades, className }: { fades: { top: number; bottom: number }; className?: string }) {
  const base = "pointer-events-none absolute inset-x-0 z-10 from-bg-default to-transparent";
  return (
    <>
      <div aria-hidden className={cn(base, "top-0 h-8 bg-gradient-to-b", className)} style={{ opacity: fades.top }} />
      <div aria-hidden className={cn(base, "bottom-0 h-12 bg-gradient-to-t", className)} style={{ opacity: fades.bottom }} />
    </>
  );
}

export interface ScrollAreaProps extends HTMLAttributes<HTMLDivElement> {
  viewportClassName?: string;
  /** Override the fade color (default `from-bg-default`) to match the surface. */
  fadeClassName?: string;
}

/** Scrollable region with top/bottom fades. */
export const ScrollAreaWithFades = forwardRef<HTMLDivElement, ScrollAreaProps>(
  ({ className, viewportClassName, fadeClassName, children, ...props }, _ref) => {
    const { ref, fades } = useScrollFades();
    return (
      <div className={cn("relative min-h-0", className)} {...props}>
        <div ref={ref} tabIndex={0} className={cn("scrollbar-hide h-full overflow-y-auto outline-none", viewportClassName)}>
          {children}
        </div>
        <ScrollFades fades={fades} className={fadeClassName} />
      </div>
    );
  },
);
ScrollAreaWithFades.displayName = "ScrollAreaWithFades";
