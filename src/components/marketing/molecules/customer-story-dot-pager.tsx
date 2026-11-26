"use client";

import { cn } from "@/lib/utils";
import { useRef } from "react";

const themes = {
  dark: {
    pill: "bg-white/10",
    activeDot: "bg-white/25",
    progressFill: "bg-white",
    inactiveDot: "bg-white/40 hover:bg-white/70",
    focusRing: "focus-visible:ring-white/40",
    pauseButton: "bg-white/10 text-white hover:bg-white/20",
  },
  light: {
    pill: "bg-black/[0.08]",
    activeDot: "bg-black/10",
    progressFill: "bg-neutral-800",
    inactiveDot: "bg-black/30 hover:bg-black/50",
    focusRing: "focus-visible:ring-black/20",
    pauseButton: "bg-black/[0.08] text-neutral-800 hover:bg-black/[0.12]",
  },
};

/** Slideshow pager: dots (the active one fills over `interval` ms, then calls onAutoAdvance) + pause/resume button. */
export function DotPager({
  count,
  activeIndex,
  paused,
  autoplayRunning,
  interval,
  shouldReduceMotion,
  variant = "dark",
  tablistLabel,
  getTabLabel,
  onSelect,
  onAutoAdvance,
  onTogglePause,
  className,
}: {
  count: number;
  activeIndex: number;
  paused: boolean;
  autoplayRunning: boolean;
  interval: number;
  shouldReduceMotion?: boolean | null;
  variant?: keyof typeof themes;
  tablistLabel: string;
  getTabLabel: (i: number) => string;
  onSelect: (i: number) => void;
  onAutoAdvance: (i: number) => void;
  onTogglePause: () => void;
  className?: string;
}) {
  const y = themes[variant];
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div
        role="tablist"
        aria-label={tablistLabel}
        onKeyDown={(e) => {
          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
          e.preventDefault();
          const n =
            (activeIndex + (e.key === "ArrowRight" ? 1 : -1) + count) % count;
          onSelect(n);
          refs.current[n]?.focus();
        }}
        className={cn(
          "flex h-[30px] items-center gap-2 rounded-full px-3",
          y.pill,
        )}
      >
        {Array.from({ length: count }, (_, i) => {
          const on = i === activeIndex;
          return (
            <button
              key={i}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="tab"
              aria-selected={on}
              tabIndex={on ? 0 : -1}
              aria-label={getTabLabel(i)}
              onClick={() => onSelect(i)}
              className={cn(
                "relative overflow-hidden rounded-full outline-none transition-all duration-300 ease-out",
                "focus-visible:ring-2",
                y.focusRing,
                on
                  ? cn("h-1.5 w-8", y.activeDot)
                  : cn("size-1.5", y.inactiveDot),
              )}
            >
              {on &&
                (shouldReduceMotion ? (
                  <span
                    className={cn(
                      "absolute inset-0 rounded-full",
                      y.progressFill,
                    )}
                  />
                ) : (
                  <span
                    key={`progress-${activeIndex}`}
                    onAnimationEnd={() =>
                      onAutoAdvance((activeIndex + 1) % count)
                    }
                    className={cn(
                      "absolute inset-0 origin-left animate-dot-progress rounded-full",
                      y.progressFill,
                    )}
                    style={{
                      animationDuration: `${interval}ms`,
                      animationPlayState: autoplayRunning
                        ? "running"
                        : "paused",
                    }}
                  />
                ))}
            </button>
          );
        })}
      </div>
      <button
        type="button"
        onClick={onTogglePause}
        aria-label={paused ? "Resume slideshow" : "Pause slideshow"}
        className={cn(
          "flex size-[30px] shrink-0 items-center justify-center rounded-full outline-none transition-colors focus-visible:ring-2",
          y.pauseButton,
          y.focusRing,
        )}
      >
        {paused ? (
          <svg
            viewBox="0 0 10 10"
            className="size-2.5 fill-current stroke-current [stroke-linejoin:round]"
            strokeWidth="1.5"
            aria-hidden
          >
            <path d="M3.2 2.4 L7.6 5 L3.2 7.6 Z" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 10 10"
            className="size-2.5 fill-current"
            aria-hidden
          >
            <rect x="2.25" y="1" width="2" height="8" rx="1" />
            <rect x="5.75" y="1" width="2" height="8" rx="1" />
          </svg>
        )}
      </button>
    </div>
  );
}
