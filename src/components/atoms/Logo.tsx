import { useId } from "react";
import { cn } from "@/lib/cn";

// Komputy emblem (Platform Blueprint v1.0): rising bars on a navy to teal tile (lifted, with a light edge, so it reads on the navy page) inside an orbit ring. The same paths
// are used for src/app/icon.svg; the wordmark follows the surrounding text colour (navy on light, white on navy).
export function Mark({ className, title }: { className?: string; title?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 48 48" className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs>
        <linearGradient id={`${id}t`} x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse"><stop stopColor="#1A4670" /><stop offset="1" stopColor="#0F766E" /></linearGradient>
        <linearGradient id={`${id}o`} x1="2" y1="34" x2="46" y2="14" gradientUnits="userSpaceOnUse"><stop stopColor="#14B8A6" /><stop offset="1" stopColor="#0F766E" /></linearGradient>
      </defs>
      <rect x="9" y="9" width="30" height="30" rx="8" fill={`url(#${id}t)`} stroke="#FFFFFF" strokeOpacity="0.18" />
      <rect x="15" y="25" width="4.5" height="8" rx="1.5" fill="#E6F7F5" />
      <rect x="21.75" y="20" width="4.5" height="13" rx="1.5" fill="#E6F7F5" />
      <rect x="28.5" y="15" width="4.5" height="18" rx="1.5" fill="#14B8A6" />
      <path d="M5.5 30.5C2.5 26 10 17.5 22.5 12.5S44.5 9 44 15.5" fill="none" stroke={`url(#${id}o)`} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** Komputy emblem + wordmark. */
export function Logo({ wordmark = true, className }: { wordmark?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-fg", className)}>
      <Mark className="size-8 shrink-0" title={wordmark ? undefined : "Komputy"} />
      {wordmark && <span className="text-[22px] font-semibold leading-none tracking-[-0.03em]">Komputy</span>}
    </span>
  );
}
