"use client";

import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";
import createGlobe, { type Globe as CobeGlobe } from "cobe";
import { useInView, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";

type RGB = [number, number, number];
type LatLng = [number, number];

const TAU = 2 * Math.PI;
const THETA = 0.21;

export type GlobeProps = {
  /** Locations to light up; `maxEvents` of them are shown at once and rotated every 1 to 5s. */
  markers: LatLng[];
  maxEvents?: number;
  markerColor?: RGB;
  markerElevation?: number;
  markerSize?: number;
  glowColor?: RGB;
  /** Radians added to phi per 60fps frame. */
  rotationSpeed?: number;
  /** Starting rotation in radians (which longitude faces the viewer first). */
  initialPhi?: number;
  showOnMobile?: boolean;
  className?: string;
};

/** Rotating, draggable dotted globe (cobe) with markers that grow in and fade out. Mounts only in view, WebGL permitting. */
export function Globe({ className, showOnMobile = false, ...props }: GlobeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const { isMobile } = useMediaQuery();
  const [webgl, setWebgl] = useState(true);

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      (c.getContext("webgl") as WebGLRenderingContext).getSupportedExtensions();
    } catch {
      setWebgl(false);
    }
  }, []);

  return <div ref={ref} className={cn("h-full", className)}>{webgl && inView && (showOnMobile || !isMobile) && <GlobeCanvas {...props} />}</div>;
}

function GlobeCanvas({
  markers,
  maxEvents = 20,
  markerColor = [20 / 255, 184 / 255, 166 / 255],
  markerElevation = 0.05,
  markerSize = 0.05,
  glowColor = [214 / 255, 236 / 255, 242 / 255],
  rotationSpeed = 0.002,
  initialPhi = -0.5,
}: Omit<GlobeProps, "className" | "showOnMobile">) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragStart = useRef<number | null>(null);
  const dragOffset = useRef(0);
  const drag = useSpring(0, { mass: 1, stiffness: 280, damping: 60 });
  const [active, setActive] = useState<LatLng[]>(() => markers.slice(-maxEvents));
  const activeRef = useRef(active);
  activeRef.current = active;

  // Swap one visible marker for a random hidden one every 1 to 5s, like dub.co's live event feed.
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      setActive((cur) => {
        const pool = markers.filter((m) => !cur.includes(m));
        return pool.length ? [pool[Math.floor(Math.random() * pool.length)], ...cur.slice(0, -1)] : cur;
      });
      t = setTimeout(tick, 4000 * Math.random() + 1000);
    };
    tick();
    return () => clearTimeout(t);
  }, [markers]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let phi = initialPhi;
    let theta = THETA;
    let width = 0;
    let resized = false;
    let frame = 0;
    let last = 0;
    const sizes = new Map<string, { location: LatLng; size: number }>();
    const onResize = () => {
      if (canvas.offsetWidth !== width) {
        width = canvas.offsetWidth;
        resized = true;
      }
    };
    window.addEventListener("resize", onResize);
    onResize();

    const globe: CobeGlobe = createGlobe(canvas, {
      devicePixelRatio: 1,
      width,
      height: width,
      phi,
      theta,
      dark: 0,
      diffuse: 1.35,
      scale: 1,
      mapSamples: 16000,
      mapBrightness: 5,
      baseColor: [1, 1, 1],
      markerColor,
      markerElevation,
      offset: [0, 0],
      glowColor,
      opacity: 0.9,
      markers: [],
    });

    const loop = (now: number) => {
      const k = last ? Math.min((now - last) / (1000 / 60), 4) : 1; // frames elapsed at 60fps
      last = now;
      const ease = (x: number) => 1 - Math.pow(1 - x, k);

      const want = new Set(activeRef.current.map((m) => m.join(",")));
      activeRef.current.forEach((m) => {
        const key = m.join(",");
        if (!sizes.has(key)) sizes.set(key, { location: m, size: 0 });
      });
      sizes.forEach((m, key) => {
        const target = want.has(key) ? markerSize : 0;
        m.size += (target - m.size) * ease(0.1);
        if (target === 0 && m.size < 0.002) sizes.delete(key);
      });

      phi += rotationSpeed * k;
      theta += (THETA - theta) * ease(0.08);
      globe.update({
        phi: phi + drag.get(),
        theta,
        ...(resized && { width, height: width }),
        markers: Array.from(sizes.values()),
      });
      resized = false;
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    setTimeout(() => (canvas.style.opacity = "1"), 0);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      globe.destroy();
    };
  }, [markerColor, markerElevation, markerSize, glowColor, rotationSpeed, initialPhi, drag]);

  const endDrag = () => {
    dragStart.current = null;
    if (canvasRef.current) canvasRef.current.style.cursor = "grab";
  };

  return (
    <div className="relative flex h-full items-center">
      <div style={{ width: "100%", maxWidth: 1000, aspectRatio: "1", margin: "auto", position: "relative" }}>
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            dragStart.current = e.clientX - dragOffset.current;
            e.currentTarget.style.cursor = "grabbing";
          }}
          onPointerUp={endDrag}
          onPointerOut={endDrag}
          onMouseMove={(e) => {
            if (dragStart.current === null) return;
            dragOffset.current = e.clientX - dragStart.current;
            drag.set(dragOffset.current / 200);
          }}
          onTouchMove={(e) => {
            if (dragStart.current === null || !e.touches[0]) return;
            dragOffset.current = e.touches[0].clientX - dragStart.current;
            drag.set(dragOffset.current / 100);
          }}
          style={{ contain: "layout paint size", opacity: 0, transition: "opacity 1s ease" }}
          className="size-full [mask-image:linear-gradient(135deg,black,transparent_70%)]"
        />
      </div>
    </div>
  );
}
