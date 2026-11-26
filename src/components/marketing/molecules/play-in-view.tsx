"use client";

import { useEffect, useRef, useState, type HTMLAttributes } from "react";

/** Div whose paused CSS animation (`[animation-play-state:paused]`) starts once it scrolls into view. */
export function PlayInView({
  style,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting) {
        setInView(true);
        io.disconnect();
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={inView ? { ...style, animationPlayState: "running" } : style}
      {...props}
    />
  );
}
