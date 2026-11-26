import { cn } from "@/lib/utils";

/** First letters of the first two words ("Kivu Commercial Bank" -> "KC"). */
export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

/** Neutral placeholder institution mark: monogram tile (stands in for a logo, never a real one). */
export function Monogram({ name, initials, className }: { name: string; initials?: string; className?: string }) {
  return (
    <span
      role="img"
      aria-label={name}
      className={cn(
        "inline-flex size-6 shrink-0 select-none items-center justify-center rounded-md bg-neutral-900 text-[0.625rem] font-semibold tracking-tight text-white",
        className,
      )}
    >
      {initials ?? initialsOf(name)}
    </span>
  );
}

/** Monogram + institution name in text, used where dub showed a company wordmark. */
export function Wordmark({ name, className, markClassName }: { name: string; className?: string; markClassName?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 whitespace-nowrap font-display text-base font-semibold tracking-[-0.02em]", className)}>
      <Monogram name={name} className={markClassName} />
      <span aria-hidden>{name}</span>
    </span>
  );
}
