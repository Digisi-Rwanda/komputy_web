import { cn } from "@/lib/cn";

/** Mono uppercase label with a square marker: "■ PROOF" (filled) or "□ IFRS 9" (outline). */
export function Eyebrow({ children, hollow, className }: { children: React.ReactNode; hollow?: boolean; className?: string }) {
  return (
    <p className={cn("inline-flex items-center gap-2.5 font-mono text-tag uppercase text-blue", className)}>
      <span aria-hidden className={cn("size-2.5", hollow ? "border-[1.5px] border-current" : "bg-current")} />
      {children}
    </p>
  );
}
