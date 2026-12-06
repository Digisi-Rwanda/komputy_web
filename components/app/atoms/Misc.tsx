import { cn } from "@/lib/cn";

/** Mono UPPERCASE label with the blue square bullet. */
export function Label({ children, className, as: As = "span" }: { children: React.ReactNode; className?: string; as?: "span" | "h2" | "h3" | "h4" | "p" }) {
  return (
    <As className={cn("inline-flex items-center gap-2 font-mono text-[0.72rem] font-medium tracking-[0.06em] text-ink uppercase", className)}>
      <span aria-hidden className="size-2 shrink-0 bg-blue" />
      {children}
    </As>
  );
}

/** Bordered 28-32px square holding a Lucide icon. */
export function IconBox({ icon: Icon, size = 32, tone = "line", className }: { icon: React.ComponentType<{ className?: string; strokeWidth?: number }>; size?: 28 | 32 | 40; tone?: "line" | "blue" | "ink"; className?: string }) {
  const t = { line: "border-line-2 text-ink bg-white", blue: "border-line-blue bg-wash text-blue", ink: "border-tile bg-tile text-white" }[tone];
  return (
    <span aria-hidden className={cn("grid shrink-0 place-items-center border", t, className)} style={{ width: size, height: size }}>
      <Icon strokeWidth={1.5} className={size > 32 ? "size-5" : "size-4"} />
    </span>
  );
}

/** Square avatar with initials. */
export function Avatar({ name, size = 32, tone = "ink", className }: { name: string; size?: 24 | 28 | 32 | 40; tone?: "ink" | "grey" | "blue"; className?: string }) {
  const initials = name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const t = { ink: "bg-tile text-white", grey: "bg-off-wash text-ink border border-line", blue: "bg-blue text-white" }[tone];
  return (
    <span role="img" aria-label={name} className={cn("grid shrink-0 place-items-center font-mono font-medium", t, className)} style={{ width: size, height: size, fontSize: size * 0.36 }}>
      {initials}
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden className={cn("block h-3 bg-skeleton motion-safe:animate-pulse", className)} />;
}

/** Thin progress bar. value 0-100. */
export function ProgressBar({ value, tone = "blue", label, className }: { value: number; tone?: "blue" | "s1" | "s2" | "s3"; label?: string; className?: string }) {
  const bg = { blue: "bg-blue", s1: "bg-s1", s2: "bg-s2", s3: "bg-s3" }[tone];
  return (
    <span role="progressbar" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100} className={cn("block h-1 w-full bg-line", className)}>
      <span className={cn("block h-full transition-[width] duration-300 motion-reduce:transition-none", bg)} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </span>
  );
}

/** Segmented quota meter: "RUNS THIS MONTH 7 / 20". One block per unit (capped at 40 blocks). */
export function QuotaMeter({ used, total, label, className }: { used: number; total: number; label?: string; className?: string }) {
  const n = Math.min(total, 40);
  const filled = Math.round((used / total) * n);
  const tone = used / total >= 0.9 ? "bg-s3" : used / total >= 0.75 ? "bg-s2" : "bg-blue";
  return (
    <div className={cn("grid gap-1.5", className)}>
      {label && (
        <div className="flex justify-between font-mono text-[0.68rem] tracking-[0.05em] text-ink uppercase tabular-nums">
          <span>{label}</span>
          <span>{used} / {total}</span>
        </div>
      )}
      <div role="meter" aria-label={label ?? "Quota"} aria-valuenow={used} aria-valuemin={0} aria-valuemax={total} className="flex h-1.5 gap-0.5">
        {Array.from({ length: n }, (_, i) => <span key={i} className={cn("flex-1", i < filled ? tone : "bg-line")} />)}
      </div>
    </div>
  );
}
