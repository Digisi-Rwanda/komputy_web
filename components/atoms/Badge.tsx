import { cn } from "@/lib/cn";

export function Badge({ status, className }: { status: "live" | "soon"; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center px-1.5 font-mono text-[0.66rem] leading-none uppercase tracking-wider",
        status === "live" ? "bg-blue text-white" : "border border-line text-muted",
        className,
      )}
    >
      {status === "live" ? "Live" : "Soon"}
    </span>
  );
}

/** Inline mono chip with blue fill, e.g. "IN-REGION". */
export function Chip({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("inline-flex h-6 items-center bg-blue px-2 font-mono text-[0.7rem] uppercase text-white", className)}>{children}</span>;
}
