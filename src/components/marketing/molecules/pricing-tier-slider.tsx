"use client";

import { cn } from "@/lib/utils";
import {
  animate,
  frame,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";

const settle = {
  type: "spring",
  stiffness: 420,
  damping: 30,
  mass: 0.9,
} as const;
const drag = {
  type: "spring",
  stiffness: 1000,
  damping: 60,
  mass: 0.6,
} as const;
const R = 12.5;

type Props = {
  /** Tier index range this slider covers (inclusive). */
  min: number;
  max: number;
  value: number;
  onChange: (value: number, overflow: number) => void;
  valueText: string;
  /** When set, the slider continues 2 ticks past `max` into a log-scale overflow amount. */
  overflowRange?: { base: number; cap: number };
  /** Overflow amount (same unit as base/cap); 0 = none, Infinity = unlimited. */
  overflow?: number;
  label?: string;
  className?: string;
  style?: CSSProperties;
};

/** Stepped ECL runs slider with tick marks and springy thumb. */
export function PricingTierSlider({
  min,
  max,
  value,
  onChange,
  valueText,
  overflowRange,
  overflow = 0,
  label = "ECL runs per month",
  className,
  style,
}: Props) {
  const track = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [dragging, setDragging] = useState(false);
  const [width, setWidth] = useState<number | null>(null);

  const canOverflow = !!overflowRange;
  const cur = Math.min(Math.max(value, min), max);
  const over = canOverflow && overflow > 0;
  const { base, cap } = overflowRange ?? { base: 1, cap: 1 };
  const decades = Math.log10(cap / base);
  const decadesOf = (a: number) =>
    a === Infinity
      ? decades
      : a > base
        ? Math.min(Math.log10(a / base), decades)
        : 0;
  const amountAt = (d: number) => {
    const s = base * 10 ** Math.min(d, decades);
    const step = 10 ** (Math.floor(Math.log10(s)) - 2);
    const r = Math.min(Math.round(s / step) * step, cap);
    return r > base ? r : 0;
  };
  const stepOverflow = (a: number, d: number) =>
    a === Infinity
      ? d > 0
        ? Infinity
        : cap
      : d > 0 && a >= cap
        ? Infinity
        : amountAt(decadesOf(a) + d);

  const end = max + (canOverflow ? 2 : 0);
  const frac = (p: number) => (end === min ? 1 : (p - min) / (end - min));
  const pos = over ? max + Math.min(decadesOf(overflow), 2) : cur;
  const px = (w: number, p: number) => R + frac(p) * (w - 2 * R);

  useLayoutEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => setWidth(el.getBoundingClientRect().width);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const x = useMotionValue(0);
  const fill = useMotionValue(0);
  useMotionValueEvent(x, "change", (v) => fill.set(v - R));
  const target = width === null ? null : px(width, pos);
  const lastWidth = useRef(width);
  useLayoutEffect(() => {
    if (target === null || dragging) return;
    if (reduced || lastWidth.current !== width) x.jump(target);
    else animate(x, target, settle);
    lastWidth.current = width;
  }, [target, width, dragging, x, reduced]);

  // Squash & stretch from thumb velocity and press state.
  const velocity = useMotionValue(0);
  useMotionValueEvent(x, "change", () => {
    const tick = () => {
      const v = x.getVelocity();
      velocity.set(v);
      if (v) frame.update(tick);
    };
    frame.update(tick, false, true);
  });
  const pressed = useSpring(0, { stiffness: 600, damping: 26 });
  const k = (v: number) => (reduced ? 0 : Math.min(Math.abs(v) / 2400, 1));
  const scaleX = useTransform(
    [velocity, pressed],
    ([v, p]: number[]) => (1 + 0.3 * k(v)) * (1 + 0.07 * p),
  );
  const scaleY = useTransform(
    [velocity, pressed],
    ([v, p]: number[]) => (1 - 0.16 * k(v)) * (1 - 0.07 * p),
  );

  const emit = (v: number, o = 0) => {
    if (v !== value || o !== overflow) onChange(v, o);
  };
  const grab = useRef(0);
  const geometry = () => {
    const el = track.current;
    if (!el) return null;
    const { left, width: w } = el.getBoundingClientRect();
    const trackEnd = w - R;
    const edge = window.innerWidth - left;
    const far = Math.max(edge - 32, trackEnd + 1);
    return {
      left,
      w,
      trackEnd,
      edge,
      pxPerDecade: (far - trackEnd) / (decades - 2),
    };
  };
  const moveTo = (clientX: number, t: typeof settle | typeof drag) => {
    const g = geometry();
    if (!g) return;
    const l = clientX - g.left + grab.current;
    const clamped = Math.min(Math.max(l, R), g.trackEnd);
    if (reduced) x.jump(clamped);
    else animate(x, clamped, t);
    const p = min + ((l - R) / (g.trackEnd - R)) * (end - min);
    if (canOverflow && p > max)
      emit(
        max,
        l > g.edge - 12
          ? Infinity
          : amountAt(
              l <= g.trackEnd ? p - max : 2 + (l - g.trackEnd) / g.pxPerDecade,
            ),
      );
    else emit(Math.min(Math.max(Math.round(p), min), max));
  };
  const release = () => {
    setDragging(false);
    pressed.set(0);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const d = (e.shiftKey || e.key.startsWith("Page") ? 4 : 1) * 0.5;
    switch (e.key) {
      case "ArrowRight":
      case "ArrowUp":
      case "PageUp":
        if (cur < max) emit(cur + 1);
        else if (canOverflow) emit(cur, stepOverflow(overflow, d));
        break;
      case "ArrowLeft":
      case "ArrowDown":
      case "PageDown":
        if (over) emit(cur, stepOverflow(overflow, -d));
        else emit(Math.max(cur - 1, min));
        break;
      case "Home":
        emit(min);
        break;
      case "End":
        emit(max);
        break;
      default:
        return;
    }
    e.preventDefault();
  };

  const left = `calc(${R}px + ${frac(pos)} * (100% - ${2 * R}px))`;

  return (
    <div
      className={cn(
        "flex cursor-pointer touch-pan-y select-none flex-col gap-4 p-3",
        className,
      )}
      style={style}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        const g = geometry();
        if (!g) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        setDragging(true);
        pressed.set(1);
        const at = e.clientX - g.left;
        const d = decadesOf(overflow);
        const thumb = over
          ? overflow === Infinity
            ? g.edge - 12 + 1
            : d > 2
              ? g.trackEnd + (d - 2) * g.pxPerDecade
              : px(g.w, pos)
          : px(g.w, pos);
        grab.current = Math.abs(at - x.get()) <= 18 ? thumb - at : 0;
        moveTo(e.clientX, settle);
      }}
      onPointerMove={(e) => {
        if (!dragging) return;
        if (e.pointerType === "mouse" && e.buttons === 0) return release();
        moveTo(e.clientX, drag);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
    >
      <div ref={track} className="relative h-0.5">
        <div
          className="absolute inset-y-0 rounded-full bg-neutral-200"
          style={{ left: R, right: R }}
        />
        <motion.div
          className="absolute inset-y-0 rounded-full bg-neutral-800"
          style={{ left: R, width: width ? fill : `calc(${left} - ${R}px)` }}
        />
        <motion.div
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={min}
          aria-valuemax={max + (canOverflow ? 1 : 0)}
          aria-valuenow={cur + (over ? 1 : 0)}
          aria-valuetext={valueText}
          onKeyDown={onKeyDown}
          className="absolute top-1/2 cursor-grab rounded-full bg-neutral-800 shadow-[0_1px_2px_0_rgba(0,0,0,0.12)] outline-none ring-neutral-300 ring-offset-2 ring-offset-neutral-50 focus-visible:ring-2 active:cursor-grabbing"
          style={{
            width: 18,
            height: 18,
            marginLeft: -9,
            marginTop: -9,
            left: width ? 0 : left,
            x: width ? x : 0,
            scaleX,
            scaleY,
          }}
        />
      </div>
      <div
        className="flex h-2.5 items-start justify-between px-3 [&>:only-child]:ml-auto"
        aria-hidden="true"
      >
        {Array.from({ length: end - min + 1 }, (_, i) => {
          const d = Math.abs(min + i - pos);
          return (
            <div
              key={i}
              className={cn(
                "w-px transition-[height,background-color] duration-150 ease-out motion-reduce:transition-none",
                min + i <= pos ? "bg-neutral-800" : "bg-neutral-300",
                d < 0.5 ? "h-2.5" : d < 1.5 ? "h-2" : "h-1.5",
              )}
            />
          );
        })}
      </div>
    </div>
  );
}
