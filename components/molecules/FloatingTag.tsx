import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

/** Small mono tag floating over the laptop, with an offset hatched shadow behind it. */
const DOT = { blue: "bg-blue", coral: "bg-coral", ochre: "bg-ochre" };
export function FloatingTag({ children, check, tone = "blue", className, ...rest }: { children: React.ReactNode; check?: boolean; tone?: keyof typeof DOT; className?: string } & React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span {...rest} className={cn("absolute z-20 inline-flex", className)}>
      <span aria-hidden className="absolute top-1.5 left-1.5 size-full border border-ink/15 bg-blue/15" />
      <span className="relative inline-flex h-9 items-center gap-2.5 border border-ink bg-paper px-3 font-mono text-[0.72rem] whitespace-nowrap uppercase text-ink">
        <span aria-hidden className={cn("size-2", DOT[tone])} />
        {children}
        {check && <Check className={cn("size-3.5", tone === "coral" && "text-coral-ink")} strokeWidth={2} aria-hidden />}
      </span>
    </span>
  );
}
