import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

export function Kbd({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return (
    <kbd
      className={cn(
        "bg-bg-default text-content-subtle ring-1 ring-inset ring-navy-900/10 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 font-sans text-xs font-medium",
        className,
      )}
      {...props}
    />
  );
}
