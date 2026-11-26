import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

export function Kbd({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return (
    <kbd
      className={cn(
        "border-border-subtle bg-bg-muted text-content-subtle inline-flex h-5 min-w-5 items-center justify-center rounded border px-1.5 font-sans text-xs font-medium",
        className,
      )}
      {...props}
    />
  );
}
