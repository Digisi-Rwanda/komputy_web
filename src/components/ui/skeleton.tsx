import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

export function Skeleton({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden
      className={cn("bg-bg-subtle animate-pulse motion-reduce:animate-none rounded-md", className)}
      {...props}
    />
  );
}
