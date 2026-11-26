"use client";

import { cn } from "@/lib/utils";
import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

export interface AnimatedEmptyStateProps {
  title: string;
  description?: ReactNode;
  /** Content of each scrolling placeholder card; a function receives the card index. */
  cardContent: ReactNode | ((index: number) => ReactNode);
  cardCount?: number;
  /** Small pill above the title, e.g. "New". */
  pill?: ReactNode;
  /** Buttons/links under the description. */
  actions?: ReactNode;
  className?: string;
}

/** Empty state with an endlessly scrolling stack of placeholder cards. */
export function AnimatedEmptyState({
  title,
  description,
  cardContent,
  cardCount = 3,
  pill,
  actions,
  className,
}: AnimatedEmptyStateProps) {
  const reduce = useReducedMotion();
  const cards = [...Array(cardCount * 2)].map((_, i) => (
    <div
      key={i}
      aria-hidden
      className="mt-3 flex items-center gap-3 rounded-xl border border-border-subtle bg-bg-default p-3.5 shadow-[0_4px_12px_0_rgb(0_0_0/0.05)]"
    >
      {typeof cardContent === "function" ? cardContent(i % cardCount) : cardContent}
    </div>
  ));

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-6 rounded-xl border border-border-subtle bg-bg-default px-4 py-10 md:min-h-[440px]",
        className,
      )}
    >
      <div className="h-36 w-full max-w-64 overflow-hidden px-4 [mask-image:linear-gradient(transparent,black_15%,black_85%,transparent)]">
        <motion.div
          animate={reduce ? undefined : { y: ["0%", "-50%"] }}
          transition={{ duration: cardCount * 8, ease: "linear", repeat: Infinity }}
        >
          {cards}
        </motion.div>
      </div>
      {pill && (
        <span className="rounded-full border border-border-subtle bg-bg-muted px-2.5 py-0.5 text-xs font-medium text-content-default">
          {pill}
        </span>
      )}
      <div className="max-w-sm text-center">
        <h3 className="text-base font-medium text-content-emphasis">{title}</h3>
        {description && <div className="mt-2 text-pretty text-sm text-content-subtle">{description}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center justify-center gap-2">{actions}</div>}
    </div>
  );
}

/** Grey bar used to sketch text inside placeholder cards. */
export function SkeletonLine({ className }: { className?: string }) {
  return <div className={cn("h-2.5 rounded-full bg-bg-emphasis", className)} />;
}
