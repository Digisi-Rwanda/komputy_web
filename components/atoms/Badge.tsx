import { cn } from "@/lib/cn";

export function Badge({ status, className }: { status: "live" | "soon"; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center px-1.5 font-mono text-[0.66rem] leading-none uppercase tracking-wider",
        status === "live" ? "bg-blue text-on-brand" : "border border-ochre/50 bg-ochre-wash text-ochre-ink",
        className,
      )}
    >
      {status === "live" ? "Live" : "Soon"}
    </span>
  );
}

/** Inline mono chip with blue fill, e.g. "IN-REGION". */
const CHIP = { blue: "bg-blue text-on-brand", navy: "bg-navy text-white", ochre: "border border-ochre/50 bg-ochre-wash text-ochre-ink", coral: "bg-coral-ink text-white" };
export function Chip({ children, tone = "blue", className }: { children: React.ReactNode; tone?: keyof typeof CHIP; className?: string }) {
  return <span className={cn("inline-flex h-6 items-center px-2 font-mono text-[0.7rem] uppercase", CHIP[tone], className)}>{children}</span>;
}
