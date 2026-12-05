import { cn } from "@/lib/cn";

/** Square-blocks spinner (P13): four blocks pulse in turn. Static under reduced motion. */
export function Spinner({ className, label = "Loading" }: { className?: string; label?: string }) {
  return (
    <span role="status" aria-label={label} className={cn("inline-grid size-3.5 grid-cols-2 gap-px", className)}>
      {[0, 150, 450, 300].map((d) => (
        <span key={d} className="bg-current motion-safe:animate-pulse" style={{ animationDelay: `${d}ms` }} />
      ))}
    </span>
  );
}
