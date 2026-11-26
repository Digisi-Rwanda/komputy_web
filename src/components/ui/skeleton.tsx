import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

export function Skeleton({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden
      className={cn("bg-bg-emphasis/70 animate-pulse rounded-md", className)}
      {...props}
    />
  );
}
