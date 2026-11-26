import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

/** The fake app window frame (outer bezel + white screen, 1600px tall scroll area); `overlay` renders above the content (e.g. a loading spinner). */
export function AppWindow({
  children,
  overlay,
  className,
}: {
  children?: ReactNode;
  overlay?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "size-full rounded-t-xl border-x border-t border-neutral-200 px-1.5 pt-1.5 transition-transform duration-300 sm:rounded-t-[1.25rem] sm:px-3 sm:pt-3",
        "group-data-[current=false]:translate-y-6",
        "[mask-image:linear-gradient(black_50%,transparent_90%)]",
        className,
      )}
    >
      <div className="relative size-full overflow-hidden rounded-t-lg border-x border-t border-neutral-300 bg-white drop-shadow-sm sm:rounded-t-xl">
        {overlay}
        <div className="relative h-[1600px] w-full">{children}</div>
      </div>
    </div>
  );
}
