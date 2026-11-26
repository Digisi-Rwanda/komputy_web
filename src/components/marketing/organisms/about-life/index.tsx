"use client";

import { aboutLifeContent } from "@/content/pages/about";
import { useCallback, useEffect, useRef, type CSSProperties, type PointerEvent } from "react";

export function AboutLife({
  content = aboutLifeContent,
}: {
  content?: typeof aboutLifeContent;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const firstSet = useRef<HTMLUListElement>(null);
  const offset = useRef(0);
  const setWidth = useRef(0);
  const speed = useRef(1); // eased auto-scroll factor, 0 while hovered
  const speedTarget = useRef(1);
  const velocity = useRef(0); // fling momentum, px/s
  const drag = useRef<{ pointerId: number; x: number; t: number } | null>(null);

  // Endless auto-scroll (one set per 120s) with hover pause, drag, fling and horizontal wheel, as on dub.co.
  useEffect(() => {
    const vp = viewport.current;
    const tr = track.current;
    const set = firstSet.current;
    if (!vp || !tr || !set) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ro = new ResizeObserver(() => (setWidth.current = set.offsetWidth));
    ro.observe(set);
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(now - last, 64) / 1000;
      last = now;
      speed.current += (speedTarget.current - speed.current) * (1 - Math.exp(-dt / 0.2));
      const w = setWidth.current;
      if (w > 0) {
        if (!drag.current) {
          offset.current += velocity.current * dt;
          velocity.current *= Math.exp(-4 * dt);
          if (Math.abs(velocity.current) < 1) velocity.current = 0;
          if (!reduced) offset.current += (w / 120) * speed.current * dt;
        }
        offset.current = ((offset.current % w) + w) % w;
        tr.style.transform = `translate3d(${-offset.current}px, 0, 0)`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const onWheel = (e: WheelEvent) => {
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
      if (!d) return;
      e.preventDefault();
      velocity.current = 0;
      offset.current += d;
    };
    vp.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      vp.removeEventListener("wheel", onWheel);
    };
  }, []);

  const onPointerDown = useCallback((e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { pointerId: e.pointerId, x: e.clientX, t: e.timeStamp };
    velocity.current = 0;
  }, []);
  const onPointerMove = useCallback((e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dt = Math.max(e.timeStamp - d.t, 1) / 1000;
    offset.current -= dx;
    velocity.current = (-dx / dt) * 0.8 + velocity.current * 0.2;
    drag.current = { pointerId: e.pointerId, x: e.clientX, t: e.timeStamp };
  }, []);
  const onPointerUp = useCallback((e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId) return;
    if (e.timeStamp - d.t > 100) velocity.current = 0; // held still before release: no fling
    drag.current = null;
  }, []);

  return (
    <div className="relative w-full overflow-hidden bg-neutral-50">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 inset-y-0 mx-auto max-w-grid-width border-x border-dashed border-neutral-150"
      />
      <div className="px-4">
        <div className="mx-auto grid w-full max-w-grid-width grid-cols-1 gap-x-24 gap-y-6 px-5 pb-10 pt-20 sm:pb-16 sm:pt-[104px] lg:grid-cols-2">
          <h2 className="max-w-[472px] text-pretty text-3xl font-medium tracking-[-0.02em] text-neutral-900">
            {content.title}
          </h2>
          <p className="max-w-[500px] text-pretty text-lg leading-7 tracking-[-0.02em] text-neutral-500">
            {content.description}
          </p>
        </div>
      </div>
      <div
        ref={viewport}
        className="cursor-grab touch-pan-y select-none pb-14 active:cursor-grabbing sm:pb-20"
        onPointerEnter={(e) => e.pointerType !== "touch" && (speedTarget.current = 0)}
        onPointerLeave={(e) => e.pointerType !== "touch" && (speedTarget.current = 1)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div ref={track} className="flex w-max will-change-transform">
          {[false, true].map((hidden) => (
            <ul
              key={String(hidden)}
              ref={hidden ? undefined : firstSet}
              aria-hidden={hidden}
              className="flex w-max shrink-0 items-end gap-3 pr-3"
            >
              {content.photos.map((p) => (
                <li
                  key={p.label}
                  className="group relative h-[calc(var(--h)*0.65)] shrink-0 overflow-hidden rounded-xl sm:h-[var(--h)]"
                  style={
                    {
                      "--h": `${p.height}px`,
                      aspectRatio: p.aspectRatio,
                    } as CSSProperties
                  }
                >
                  <div
                    role={hidden ? undefined : "img"}
                    aria-label={hidden ? undefined : p.alt}
                    className="absolute inset-0 flex size-full items-start bg-gradient-to-br from-neutral-200 via-neutral-100 to-violet-100 p-4"
                  >
                    <span className="text-sm font-medium tracking-[-0.02em] text-neutral-600">{p.label}</span>
                  </div>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end bg-gradient-to-t from-black/60 via-black/20 to-transparent px-4 pb-3 pt-12 opacity-0 transition-opacity duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:opacity-100 motion-reduce:transition-none"
                  >
                    <span className="translate-y-2 text-sm font-medium tracking-[-0.02em] text-white transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0 motion-reduce:transition-none">
                      {p.alt}
                    </span>
                  </div>
                  <div className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-black/5" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[calc(50%-540px)] bg-[linear-gradient(to_left,rgba(250,250,250,0),#fafafa_min(318px,100%))]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-[calc(50%-540px)] bg-[linear-gradient(to_right,rgba(250,250,250,0),#fafafa_min(318px,100%))]"
      />
    </div>
  );
}
