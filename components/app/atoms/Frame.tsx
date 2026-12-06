import { cn } from "@/lib/cn";

/** Soft solid shade for the offset shadow behind floating cards (was a diagonal hatch: too busy). */
export const SHADE = "bg-navy/10";
/** Plain tinted strip for the outer gutters (was dense hairlines). */
export const GUTTER = "bg-gutter";

/** White sharp card with a soft offset shade 4px down-right. Wrap floating content (popovers, modals, tooltips). */
export function Floating({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className="relative">
      <span aria-hidden className={cn("absolute top-1 left-1 size-full border border-ink/15", SHADE)} />
      <div {...rest} className={cn("relative border border-line-2 bg-white", className)}>
        {children}
      </div>
    </div>
  );
}
