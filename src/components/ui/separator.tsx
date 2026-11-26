import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

export function Separator({
  orientation = "horizontal",
  decorative = true,
  className,
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  orientation?: "horizontal" | "vertical";
  /** Purely visual (default) or a semantic separator for assistive tech. */
  decorative?: boolean;
}) {
  return (
    <div
      role={decorative ? "none" : "separator"}
      aria-orientation={decorative ? undefined : orientation}
      className={cn(
        "bg-border-subtle shrink-0",
        orientation === "horizontal" ? "h-px w-full" : "h-full w-px",
        className,
      )}
      {...props}
    />
  );
}
