import { cn } from "@/lib/utils";
import type { CSSProperties, HTMLAttributes } from "react";

/** Entrance used throughout the hero: slide up + fade, staggered by `delay` (ms). */
export function SlideUp({
  delay = 0,
  offset = 10,
  className,
  style,
  ...props
}: HTMLAttributes<HTMLDivElement> & { delay?: number; offset?: number }) {
  return (
    <div
      className={cn(
        "animate-slide-up-fade motion-reduce:animate-fade-in [animation-duration:1s] [animation-fill-mode:both]",
        className,
      )}
      style={{ "--offset": `${offset}px`, animationDelay: `${delay}ms`, ...style } as CSSProperties}
      {...props}
    />
  );
}
