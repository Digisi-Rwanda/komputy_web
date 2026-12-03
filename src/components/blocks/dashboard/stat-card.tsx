"use client";

import { MiniAreaChart } from "@/components/charts/mini-area-chart";
import { cn } from "@/lib/utils";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { forwardRef, type HTMLAttributes, type ReactNode } from "react";

export interface StatCardProps extends HTMLAttributes<HTMLDivElement> {
  label: ReactNode;
  /** Pre-formatted value, e.g. "12.4K" or "$3,210". */
  value: ReactNode;
  /** Fractional change vs. previous period: 0.12 = +12%. */
  delta?: number;
  /** Set when a decrease is good (e.g. churn), flips the delta color. */
  invertDelta?: boolean;
  deltaLabel?: ReactNode;
  sparkline?: { date: Date; value: number }[];
  /** Tailwind text color class for the sparkline. */
  sparklineClassName?: string;
  icon?: ReactNode;
  loading?: boolean;
}

export const StatCard = forwardRef<HTMLDivElement, StatCardProps>(
  (
    {
      label,
      value,
      delta,
      invertDelta,
      deltaLabel = "vs last period",
      sparkline,
      sparklineClassName = "text-blue-500",
      icon,
      loading,
      className,
      ...props
    },
    ref,
  ) => {
    const up = (delta ?? 0) >= 0;
    const good = invertDelta ? !up : up;
    return (
      <div
        ref={ref}
        className={cn(
          "bg-bg-default relative flex flex-col overflow-hidden rounded-[20px] shadow-card ring-1 ring-navy-900/5",
          className,
        )}
        {...props}
      >
        <div className="flex flex-col gap-1 p-4 pb-2">
          <div className="text-content-subtle flex items-center gap-1.5 text-sm">
            {icon && <span className="[&_svg]:size-4">{icon}</span>}
            {label}
          </div>
          {loading ? (
            <div className="bg-bg-subtle my-1 h-7 w-24 animate-pulse rounded-full" />
          ) : (
            <div className="text-content-emphasis text-2xl font-semibold tabular-nums tracking-tight">
              {value}
            </div>
          )}
          {delta !== undefined && !loading && (
            <div className="flex items-center gap-1.5 text-xs">
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold tabular-nums",
                  good
                    ? "bg-bg-success text-content-success"
                    : "bg-bg-error text-content-error",
                )}
              >
                {up ? (
                  <ArrowUpRight className="size-3" />
                ) : (
                  <ArrowDownRight className="size-3" />
                )}
                {Math.abs(delta * 100).toFixed(1)}%
              </span>
              <span className="text-content-subtle">{deltaLabel}</span>
            </div>
          )}
        </div>
        {sparkline && sparkline.length > 1 && (
          <div className={cn("h-14", loading && "opacity-0", sparklineClassName)}>
            <MiniAreaChart data={sparkline} padding={{ top: 4, bottom: 0 }} />
          </div>
        )}
      </div>
    );
  },
);
StatCard.displayName = "StatCard";
