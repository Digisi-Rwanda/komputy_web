import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

/**
 * Fluid page width: grows with the screen (gutter 16px to 80px) up to 1600px, so big screens are used instead of
 * leaving empty sides. Replaces the fixed 1080px column section by section.
 */
export function SiteContainer({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mx-auto w-full max-w-[calc(1600px+2*clamp(1rem,4vw,5rem))] px-[clamp(1rem,4vw,5rem)]", className)} {...props} />;
}
