import { cn } from "@/lib/cn";

/** Mono uppercase label with a square marker: "■ PROOF" (filled) or "□ IFRS 9" (outline). */
const TONE = { blue: "text-blue", coral: "text-coral-ink", ochre: "text-ochre-ink" };

export function Eyebrow({ children, hollow, tone = "blue", className }: { children: React.ReactNode; hollow?: boolean; tone?: keyof typeof TONE; className?: string }) {
  return (
    <p className={cn("inline-flex items-center gap-2.5 font-mono text-tag uppercase", TONE[tone], className)}>
      <span aria-hidden className={cn("size-2.5", hollow ? "border-[1.5px] border-current" : "bg-current")} />
      {children}
    </p>
  );
}
