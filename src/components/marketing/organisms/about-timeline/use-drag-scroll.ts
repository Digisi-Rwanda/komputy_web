"use client";

import { useEffect, type RefObject } from "react";

// Frame-rate independent lerp (Blossom's `i`).
const lerp = (from: number, to: number, f: number, dt: number) => {
  const k = 1 - Math.exp((dt / (1000 / 60)) * Math.log(1 - f));
  return (1 - k) * from + k * to;
};
const FRICTION = 0.72;

/**
 * Mouse drag-to-scroll with momentum, snap and rubber-band overscroll for a horizontal
 * scroll-snap container: a port of the Blossom carousel dub.co uses (x axis, LTR, no repeat).
 * Fine pointers only; touch keeps native scrolling.
 */
export function useDragScroll(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches || "ontouchmove" in window) return;

    const snapType = getComputedStyle(el).scrollSnapType;
    let end = 0;
    let padStart = 0;
    let snaps: number[] = [];
    let dragging = false;
    let moved = 0;
    let lastX = 0;
    let target = 0; // where the content should be
    let current = 0; // rendered scrollLeft
    let velocity = 0;
    let overscroll = 0;
    let raf = 0;
    let lastT = 0;

    const setAnimating = (on: boolean) => {
      el.style.scrollSnapType = on ? "none" : snapType;
      if (on && !raf) {
        lastT = performance.now();
        target = el.scrollLeft;
        raf = requestAnimationFrame(tick);
      } else if (!on && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const measure = () => {
      const cs = getComputedStyle(el);
      padStart = parseFloat(cs.scrollPaddingInlineStart) || 0;
      end = el.scrollWidth - el.clientWidth - 4;
      const box = el.getBoundingClientRect();
      snaps = [];
      el.querySelectorAll<HTMLElement>("*").forEach((n) => {
        if (getComputedStyle(n).scrollSnapAlign.startsWith("start")) {
          const x = n.getBoundingClientRect().left - box.left + el.scrollLeft - (parseFloat(getComputedStyle(n).scrollMarginInlineStart) || 0) - padStart;
          if (snaps[snaps.length - 1] !== x) snaps.push(x);
        }
      });
      el.style.cursor = el.scrollWidth > el.clientWidth ? "grab" : "";
    };

    const nearest = (pos: number, v: number) => {
      const projected = pos + v / (1 - FRICTION);
      return snaps.length ? snaps.reduce((a, b) => (Math.abs(b - projected) < Math.abs(a - projected) ? b : a)) : Math.max(0, Math.min(end, projected));
    };

    function tick(t: number) {
      raf = requestAnimationFrame(tick);
      const dt = t - lastT;
      lastT = t;
      velocity *= FRICTION;
      if (dragging) current = lerp(current, target, 0.72, dt);
      else {
        target += velocity;
        current = lerp(current, target, 0.12, dt);
      }
      el!.scrollTo({ left: current, behavior: "instant" });
      // Rubber band past either edge while dragging, spring back after.
      const pull = current <= 0 ? (dragging ? -0.2 * current : 0) : current > end ? (dragging ? -(current - end) * 0.2 : 0) : 0;
      overscroll = lerp(overscroll, pull, dragging ? 0.8 : 0.12, dt);
      el!.style.transform = Math.abs(overscroll) > 0.01 ? `translateX(${Math.round(overscroll * 1000) / 1000}px)` : "";
      if (Math.abs(overscroll) <= 0.01) overscroll = 0;
      if (!dragging && Math.round(velocity * 1e12) === 0 && overscroll === 0) setAnimating(false);
    }

    const onMove = (e: PointerEvent) => {
      e.preventDefault();
      const d = lastX - e.clientX;
      target += d;
      velocity += d;
      lastX = e.clientX;
      moved += Math.abs(d);
      if (moved >= 10) setAnimating(true);
    };
    const swallowClick = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      window.removeEventListener("click", swallowClick, true);
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      el.style.cursor = "grab";
      dragging = false;
      if (moved <= 10) return;
      velocity *= 2;
      // Mandatory snap: aim the momentum so it lands exactly on the nearest snap point.
      if (snapType.includes("mandatory") || target < 0 || target > end) {
        const s = Math.max(0, Math.min(el.scrollWidth - el.clientWidth, nearest(target, velocity)));
        velocity = (s - target) * (1 - FRICTION) * (1 / FRICTION);
      }
      window.addEventListener("click", swallowClick, true);
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      measure();
      current = target = el.scrollLeft;
      lastX = e.clientX;
      velocity = 0;
      moved = 0;
      dragging = true;
      el.style.cursor = "grabbing";
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    };
    const stop = (e: WheelEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key.startsWith("Arrow") : Math.abs(e.deltaX) > Math.abs(e.deltaY)) setAnimating(false);
    };
    // Links inside must not navigate (or start a native image drag) at the end of a drag.
    const noLinkDrag = (e: Event) => e.preventDefault();

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("dragstart", noLinkDrag);
    el.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("keydown", stop);
    return () => {
      ro.disconnect();
      setAnimating(false);
      el.style.cursor = el.style.transform = el.style.scrollSnapType = "";
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("dragstart", noLinkDrag);
      el.removeEventListener("wheel", stop);
      window.removeEventListener("keydown", stop);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [ref]);
}
