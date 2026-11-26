import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

export interface MaxCharactersCounterProps extends HTMLAttributes<HTMLSpanElement> {
  value: string | null | undefined;
  maxLength: number;
}

/** `12 / 280` counter that turns amber near the limit and red over it. */
export function MaxCharactersCounter({ value, maxLength, className, ...props }: MaxCharactersCounterProps) {
  const n = value?.length ?? 0;
  const fmt = (x: number) => x.toLocaleString("en-US");
  return (
    <span
      aria-live="polite"
      className={cn(
        "text-xs tabular-nums transition-colors",
        n > maxLength ? "text-content-error" : n >= maxLength * 0.9 ? "text-content-attention" : "text-content-subtle",
        className,
      )}
      {...props}
    >
      {fmt(n)}/{fmt(maxLength)}
    </span>
  );
}
