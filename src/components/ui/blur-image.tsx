"use client";

import { cn } from "@/lib/utils";
import { ImgHTMLAttributes, memo, useEffect, useRef, useState } from "react";

export type BlurImageProps = ImgHTMLAttributes<HTMLImageElement> & {
  src: string;
  alt: string;
  /** Shown if the image fails to load or is a tiny (<=16px) placeholder. */
  fallbackSrc?: string;
};

// Blurs until loaded; memoized to prevent flicker from re-rendering.
export const BlurImage = memo(
  ({ fallbackSrc, className, onLoad, onError, ...props }: BlurImageProps) => {
    const [loading, setLoading] = useState(true);
    const [src, setSrc] = useState(props.src);
    useEffect(() => setSrc(props.src), [props.src]);
    const ref = useRef<HTMLImageElement>(null);
    // SSR'd images can finish loading before hydration, so onLoad never fires.
    useEffect(() => {
      if (ref.current?.complete && ref.current.naturalWidth) setLoading(false);
    }, []);

    const fallback =
      fallbackSrc ?? `https://avatar.vercel.sh/${encodeURIComponent(props.alt)}`;

    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        {...props}
        ref={ref}
        src={src}
        alt={props.alt}
        className={cn(
          "transition-[filter] duration-200",
          loading ? "blur-[2px]" : "blur-0",
          className,
        )}
        onLoad={(e) => {
          setLoading(false);
          const t = e.currentTarget;
          if (t.naturalWidth <= 16 && t.naturalHeight <= 16) setSrc(fallback);
          onLoad?.(e);
        }}
        onError={(e) => {
          setSrc(fallback);
          onError?.(e);
        }}
      />
    );
  },
);
BlurImage.displayName = "BlurImage";
