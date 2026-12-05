import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

/** Small mono tag floating over the laptop, with an offset hatched shadow behind it. */
export function FloatingTag({ children, check, className, ...rest }: { children: React.ReactNode; check?: boolean; className?: string } & React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span {...rest} className={cn("absolute z-20 inline-flex", className)}>
      <span aria-hidden className="absolute top-1.5 left-1.5 size-full border border-ink/40 bg-[repeating-linear-gradient(135deg,rgb(11_12_14/0.3)_0_1px,transparent_1px_5px)]" />
      <span className="relative inline-flex h-9 items-center gap-2.5 border border-ink bg-white px-3 font-mono text-[0.72rem] whitespace-nowrap uppercase text-ink">
        <span aria-hidden className="size-2 bg-blue" />
        {children}
        {check && <Check className="size-3.5" strokeWidth={2} aria-hidden />}
      </span>
    </span>
  );
}
