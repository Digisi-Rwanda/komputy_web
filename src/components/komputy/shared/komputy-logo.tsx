import { cn } from "@/lib/utils";

/** Komputy mark (bars + orbit from app/icon.svg) recoloured in Komputy teal and navy, plus optional wordmark. */
/** `tone="light"` is for dark backgrounds (marketing nav): lighter orbit and a white wordmark. */
export function KomputyLogo({
  className,
  showWordmark = true,
  tone = "dark",
}: {
  className?: string;
  showWordmark?: boolean;
  tone?: "dark" | "light";
}) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <svg viewBox="0 0 48 48" aria-hidden className="size-7 shrink-0">
        <rect x="9" y="9" width="30" height="30" rx="8" className="fill-brand-600" />
        <rect x="15" y="25" width="4.5" height="8" rx="1.5" className="fill-navy-900" />
        <rect x="21.75" y="20" width="4.5" height="13" rx="1.5" className="fill-navy-900" />
        <rect x="28.5" y="15" width="4.5" height="18" rx="1.5" className="fill-navy-700" />
        <path d="M5.5 30.5C2.5 26 10 17.5 22.5 12.5S44.5 9 44 15.5" fill="none" strokeWidth="3" strokeLinecap="round" className={tone === "light" ? "stroke-brand-300" : "stroke-brand-800"} />
      </svg>
      {showWordmark ? (
        <span className={cn("font-display text-lg font-semibold tracking-tight", tone === "light" ? "text-pure-white" : "text-content-emphasis")}>Komputy</span>
      ) : (
        <span className="sr-only">Komputy</span>
      )}
    </span>
  );
}
