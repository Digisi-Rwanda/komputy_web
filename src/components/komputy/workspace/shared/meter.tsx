import { cn } from "@/lib/utils";

/** Usage meter: label + used/limit, brand bar (amber at 80 %+). */
export function Meter({ label, used, limit, className }: { label: string; used: number; limit: number; className?: string }) {
  const pct = limit ? Math.min(100, (used / limit) * 100) : 0;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <span className="text-content-subtle flex justify-between text-xs"><span>{label}</span><span className="text-content-default font-mono tabular-nums">{used.toLocaleString("en-US")} / {limit.toLocaleString("en-US")}</span></span>
      <div role="progressbar" aria-label={label} aria-valuenow={used} aria-valuemin={0} aria-valuemax={limit} className="bg-bg-emphasis h-1.5 overflow-hidden rounded-full">
        <div className={cn("h-full rounded-full", pct >= 80 ? "bg-content-warning" : "bg-brand-600")} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
