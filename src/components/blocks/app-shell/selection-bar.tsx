"use client";

import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { focusRing } from "./shared";

export interface SelectionBarProps {
  /** Number of selected rows; the bar hides at 0. */
  count: number;
  onClear: () => void;
  /** Bulk-action buttons. */
  actions?: ReactNode;
  label?: (count: number) => ReactNode;
  className?: string;
}

/** Floating bulk-action bar, pinned to the bottom of its positioned container. */
export function SelectionBar({
  count,
  onClear,
  actions,
  label = (n) => `${n} selected`,
  className,
}: SelectionBarProps) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.div
          role="toolbar"
          aria-label="Bulk actions"
          initial={{ opacity: 0, y: reduce ? 0 : 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduce ? 0 : 12 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className={cn(
            "bg-bg-inverted text-content-inverted mx-auto flex w-fit max-w-full items-center gap-1 rounded-full p-1.5 pl-2.5 shadow-overlay ring-1 ring-white/10",
            className,
          )}
        >
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear selection"
            className={cn(
              "flex size-7 items-center justify-center rounded-full opacity-70 hover:bg-white/10 hover:opacity-100 dark:hover:bg-black/10",
              focusRing,
            )}
          >
            <X className="size-4" />
          </button>
          <span className="whitespace-nowrap pl-0.5 pr-2 text-sm font-medium tabular-nums">
            {label(count)}
          </span>
          {actions && (
            <div className="flex items-center gap-1 border-l border-white/15 pl-1.5 dark:border-black/15">
              {actions}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Ghost button styled for the inverted selection bar. */
export function SelectionBarButton({
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(
        "flex h-7 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-sm hover:bg-white/10 dark:hover:bg-black/10 [&_svg]:size-3.5",
        focusRing,
        className,
      )}
      {...props}
    />
  );
}
