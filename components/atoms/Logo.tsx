import { cn } from "@/lib/cn";

// shortcut: chevron mark redrawn from the generated images; replace with the real Komputy logo file when available.
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 24" className={cn("h-5 w-auto", className)} aria-hidden fill="currentColor">
      <path d="M0 2.5 6 0l14 8.6L34 0l6 2.5-20 12.2z" />
      <path d="M5 11.2 9.6 9l10.4 6.4L30.4 9l4.6 2.2L20 21z" opacity=".9" />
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
