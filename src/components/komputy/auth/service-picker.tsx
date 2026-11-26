"use client";
import { CircleCheck, FileText, Gauge, ShieldCheck, TrendingDown } from "lucide-react";
import type { ComponentType } from "react";
import { Badge } from "@/components/ui/badge";
import { SERVICES } from "@/lib/services";
import { cn } from "@/lib/utils";
import type { ServiceId } from "@/types/domain";

const ICONS: Record<ServiceId, ComponentType<{ className?: string }>> = { ecl: TrendingDown, leases: FileText, "credit-score": Gauge, ifrs17: ShieldCheck };

/** Multi select service cards. Coming soon services are shown but disabled. */
export function ServicePicker({ value, onChange, invalid }: { value: ServiceId[]; onChange: (v: ServiceId[]) => void; invalid?: boolean }) {
  return (
    <div role="group" aria-label="Services to try" aria-invalid={invalid || undefined} className="grid gap-2 sm:grid-cols-2">
      {SERVICES.map((s) => {
        const on = value.includes(s.id), Icon = ICONS[s.id];
        return (
          <button
            key={s.id}
            type="button"
            role="checkbox"
            aria-checked={on}
            disabled={!s.live}
            onClick={() => onChange(on ? value.filter((v) => v !== s.id) : [...value, s.id])}
            className={cn(
              "relative flex flex-col items-start gap-2 rounded-xl border p-3 text-left transition-all outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40",
              on ? "border-brand-500 bg-brand-50/60 ring-1 ring-brand-500" : "border-border-subtle bg-bg-default hover:border-border-default hover:bg-bg-muted",
              invalid && !on && "border-red-300",
              !s.live && "cursor-not-allowed opacity-60 hover:bg-bg-default",
            )}
          >
            <span className="flex w-full items-center gap-2">
              <span className={cn("flex size-8 items-center justify-center rounded-lg", on ? "bg-brand-600 text-white" : "bg-bg-subtle text-content-default")}><Icon className="size-4" /></span>
              <span className="ml-auto">{!s.live ? <Badge variant="gray">Soon</Badge> : on && <CircleCheck aria-hidden className="size-4 text-brand-600" />}</span>
            </span>
            <span className="text-sm font-medium text-content-emphasis">{s.name}</span>
            <span className="text-xs text-content-subtle">{s.standard}</span>
          </button>
        );
      })}
    </div>
  );
}
