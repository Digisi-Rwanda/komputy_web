"use client";

import { cn, nFormatter } from "@/lib/utils";
import { forwardRef, type HTMLAttributes, type ReactNode } from "react";

export type TopListItem = {
  /** Stable key; defaults to `label`. */
  id?: string;
  label: string;
  value: number;
  icon?: ReactNode;
  href?: string;
  onSelect?: () => void;
};

export interface TopListProps extends HTMLAttributes<HTMLDivElement> {
  items: TopListItem[];
  /** Max rows shown (default 6). */
  limit?: number;
  formatValue?: (value: number) => string;
  /** Tailwind classes for the bar fill. */
  barClassName?: string;
  emptyMessage?: ReactNode;
}

/** Ranked list where each row's background bar is proportional to its value. */
export const TopList = forwardRef<HTMLDivElement, TopListProps>(
  (
    {
      items,
      limit = 6,
      formatValue = (v) => nFormatter(v, { full: true }),
      barClassName = "bg-blue-500/15 dark:bg-blue-400/20",
      emptyMessage = "No data yet",
      className,
      ...props
    },
    ref,
  ) => {
    const rows = [...items].sort((a, b) => b.value - a.value).slice(0, limit);
    const max = Math.max(...rows.map((r) => r.value), 1);
    if (!rows.length)
      return (
        <div
          ref={ref}
          className={cn("text-content-subtle flex h-40 items-center justify-center text-sm", className)}
          {...props}
        >
          {emptyMessage}
        </div>
      );

    return (
      <div ref={ref} className={cn("flex flex-col gap-1", className)} {...props}>
        {rows.map((row) => {
          const content = (
            <>
              <div
                aria-hidden
                className={cn(
                  "absolute inset-y-0 left-0 rounded-lg transition-[width] duration-500 ease-out motion-reduce:transition-none",
                  barClassName,
                )}
                style={{ width: `${(row.value / max) * 100}%` }}
              />
              <span className="relative flex min-w-0 items-center gap-2.5">
                {row.icon && (
                  <span className="flex size-4 shrink-0 items-center justify-center [&_img]:size-4 [&_svg]:size-4">
                    {row.icon}
                  </span>
                )}
                <span className="text-content-emphasis truncate">{row.label}</span>
              </span>
              <span className="text-content-default relative shrink-0 tabular-nums">
                {formatValue(row.value)}
              </span>
            </>
          );
          const cls =
            "relative flex h-9 items-center justify-between gap-4 rounded-lg px-2.5 text-sm";
          const interactive = row.href || row.onSelect;
          return row.href ? (
            <a
              key={row.id ?? row.label}
              href={row.href}
              onClick={row.onSelect}
              className={cn(cls, "hover:bg-bg-muted outline-none focus-visible:ring-2 focus-visible:ring-border-emphasis")}
            >
              {content}
            </a>
          ) : interactive ? (
            <button
              key={row.id ?? row.label}
              type="button"
              onClick={row.onSelect}
              className={cn(cls, "hover:bg-bg-muted text-left outline-none focus-visible:ring-2 focus-visible:ring-border-emphasis")}
            >
              {content}
            </button>
          ) : (
            <div key={row.id ?? row.label} className={cls}>
              {content}
            </div>
          );
        })}
      </div>
    );
  },
);
TopList.displayName = "TopList";
