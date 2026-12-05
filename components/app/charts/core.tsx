"use client";
import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, REDUCED, EASE_OUT } from "@/lib/gsap";
import { cn } from "@/lib/cn";

/** Container width via ResizeObserver + GSAP entrance (lines trace, bars grow) once the chart has a size. */
export function useChart<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const ready = w > 0;
  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(`not all and ${REDUCED}`, () => {
        ref.current?.querySelectorAll<SVGPathElement>("[data-line]").forEach((el) => {
          const len = el.getTotalLength();
          gsap.fromTo(el, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.1, ease: EASE_OUT, clearProps: "strokeDasharray,strokeDashoffset" });
        });
        const q = (s: string) => ref.current?.querySelectorAll(s) ?? [];
        if (q("[data-bar]").length) gsap.from(q("[data-bar]"), { scaleY: 0, transformOrigin: "50% 100%", duration: 0.6, ease: EASE_OUT, stagger: 0.03, clearProps: "transform" });
        if (q("[data-barx]").length) gsap.from(q("[data-barx]"), { scaleX: 0, transformOrigin: "0% 50%", duration: 0.6, ease: EASE_OUT, stagger: 0.03, clearProps: "transform" });
        if (q("[data-fade]").length) gsap.from(q("[data-fade]"), { opacity: 0, duration: 0.6, ease: EASE_OUT, stagger: 0.02, clearProps: "opacity" });
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [ready] },
  );
  return { ref, w };
}

/** Arrow keys move focus between [data-pt] siblings inside the nearest [data-chart]; up/down jump `cols`. */
export function arrowNav(cols = 1) {
  return (e: React.KeyboardEvent<Element>) => {
    const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
    if (!d) return;
    e.preventDefault();
    const pts = Array.from(e.currentTarget.closest("[data-chart]")?.querySelectorAll<HTMLElement>("[data-pt]") ?? []);
    const i = pts.indexOf(e.currentTarget as HTMLElement);
    pts[(i + d + pts.length) % pts.length]?.focus();
  };
}

/** Hover/focus props for one data point. */
export function pt(i: number, set: (i: number | null) => void, label: string, cols = 1) {
  return {
    "data-pt": "",
    tabIndex: 0,
    role: "img",
    "aria-label": label,
    onMouseEnter: () => set(i),
    onMouseLeave: () => set(null),
    onFocus: () => set(i),
    onBlur: () => set(null),
    onKeyDown: arrowNav(cols),
    className: "outline-none cursor-default",
  } as const;
}

/** Sharp white card with the hatched 4px offset shadow. Positioned at (x, y) above the point, clamped to the container. */
export function Tooltip({ x, y, w, children, below, className }: { x: number; y: number; w?: number; children: React.ReactNode; below?: boolean; className?: string }) {
  const left = w ? Math.min(Math.max(x, 80), w - 80) : x;
  return (
    <div
      role="presentation"
      className={cn("pointer-events-none absolute z-20 -translate-x-1/2", below ? "mt-2.5" : "-translate-y-full -mt-2.5", className)}
      style={{ left, top: y }}
    >
      <span aria-hidden className="absolute top-1 left-1 size-full border border-ink/40 bg-[repeating-linear-gradient(135deg,rgb(11_12_14/0.3)_0_1px,transparent_1px_5px)]" />
      <div className="relative border border-ink bg-white px-2.5 py-1.5 font-mono text-[11px] leading-[1.6] whitespace-nowrap text-ink tabular-nums">{children}</div>
    </div>
  );
}

/** Visually hidden copy of the chart data for screen readers. */
export function SrTable({ caption, head, rows }: { caption: string; head: string[]; rows: (string | number)[][] }) {
  return (
    // A table ignores the 1px sr-only width and can widen scroll containers; the div clips it.
    <div className="sr-only">
    <table>
      <caption>{caption}</caption>
      <thead>
        <tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>{r.map((c, j) => (j ? <td key={j}>{c}</td> : <th key={j} scope="row">{c}</th>))}</tr>
        ))}
      </tbody>
    </table>
    </div>
  );
}

export const Sq = ({ color, className }: { color: string; className?: string }) => <span aria-hidden className={cn("inline-block size-2 shrink-0", className)} style={{ background: color }} />;
