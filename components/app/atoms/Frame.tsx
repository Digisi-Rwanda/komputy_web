import { cn } from "@/lib/cn";

/** Diagonal hatch used for the offset shadow and the dim overlay (same recipe as components/molecules/FloatingTag). */
export const HATCH = "bg-[repeating-linear-gradient(135deg,rgb(11_12_14/0.3)_0_1px,transparent_1px_5px)]";
/** Horizontal hairlines for the outer gutters. */
export const GUTTER = "bg-[repeating-linear-gradient(0deg,var(--color-line)_0_1px,transparent_1px_4px)]";

/** White sharp card with the hatched shadow 4px down-right. Wrap floating content (popovers, modals, tooltips). */
export function Floating({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className="relative">
      <span aria-hidden className={cn("absolute top-1 left-1 size-full border border-ink/30", HATCH)} />
      <div {...rest} className={cn("relative border border-line-2 bg-white", className)}>
        {children}
      </div>
    </div>
  );
}

/** 9px "+" registration marks at the four corners of the nearest positioned parent. */
export function PlusMarks({ className }: { className?: string }) {
  const m = "absolute size-[9px] -translate-1/2 text-mark";
  const plus = (pos: string) => (
    <svg key={pos} viewBox="0 0 9 9" className={cn(m, pos)} aria-hidden>
      <path d="M4.5 0v9M0 4.5h9" stroke="currentColor" />
    </svg>
  );
  return (
    <span aria-hidden className={cn("pointer-events-none absolute inset-0 z-10", className)}>
      {["top-0 left-0", "top-0 left-full", "top-full left-0", "top-full left-full"].map(plus)}
    </span>
  );
}
