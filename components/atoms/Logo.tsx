import { cn } from "@/lib/cn";

// K built as a chart: tall bar (stem), rising trend line (arm), short bar (foot).
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("h-5 w-auto", className)} aria-hidden fill="currentColor">
      <path d="M0 6h8v26H0zM10 22 26 0h6v4L14 28h-4zM22 24h10v8H22z" />
    </svg>
  );
}
export function Logo({ className, tone = "ink" }: { className?: string; tone?: "ink" | "white" }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", tone === "white" ? "text-white" : "text-ink", className)}>
      <LogoMark className="h-[22px]" />
      <span className="font-display text-[1.45rem] leading-none tracking-[-0.04em]">Komputy</span>
    </span>
  );
}
