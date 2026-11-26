import { cn } from "@/lib/utils";
import type { HTMLAttributes, ReactNode } from "react";

export interface ModalHeroProps extends HTMLAttributes<HTMLDivElement> {
  /** Centered mark, e.g. your logo or an icon. */
  icon?: ReactNode;
  /** Conic gradient stops; defaults to a violet/red/amber/green spectrum. */
  gradient?: string;
}

const DEFAULT_GRADIENT =
  "conic-gradient(from -66deg, #14B8A6 -32deg, #FF0000 63deg, #EAB308 158deg, #5CFF80 240deg, #14B8A6 328deg, #FF0000 423deg)";

/** Blurred spectrum header for welcome/upgrade modals. Pure CSS, no assets. */
export function ModalHero({ icon, gradient = DEFAULT_GRADIENT, className, ...props }: ModalHeroProps) {
  return (
    <div className={cn("relative h-44 w-full overflow-hidden bg-bg-default", className)} {...props}>
      <div className="absolute inset-0 opacity-25 saturate-150 dark:opacity-40" style={{ backgroundImage: gradient }} />
      <div className="absolute inset-0 backdrop-blur-[50px]" />
      {/* dot grid gives the gradient texture without an image */}
      <div
        aria-hidden
        className="absolute inset-0 text-content-emphasis/10 [mask-image:radial-gradient(closest-side,black,transparent)]"
        style={{ backgroundImage: "radial-gradient(currentColor 1px, transparent 1px)", backgroundSize: "14px 14px" }}
      />
      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-bg-default to-transparent" />
      {icon && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex size-16 items-center justify-center rounded-2xl border border-border-subtle bg-bg-default text-content-emphasis shadow-[0_8px_24px_-6px_rgb(0_0_0/0.2)]">
            {icon}
          </div>
        </div>
      )}
    </div>
  );
}
