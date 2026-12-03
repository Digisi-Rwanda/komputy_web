"use client";

import { Areas } from "@/components/charts/areas";
import { TimeSeriesChart } from "@/components/charts/time-series-chart";
import { XAxis } from "@/components/charts/x-axis";
import { YAxis } from "@/components/charts/y-axis";
import { cn, nFormatter } from "@/lib/utils";
import { useState, type ReactNode } from "react";
import { TopList, type TopListItem } from "./top-list";

export type AnalyticsMetric = {
  id: string;
  label: string;
  /** Pre-formatted total for the tab. */
  total: string;
  data: { date: Date; value: number }[];
  /** Tailwind text color class for the line. */
  colorClassName?: string;
};

export interface AnalyticsChartCardProps {
  metrics: AnalyticsMetric[];
  defaultMetric?: string;
  /** Right side of the tab row, e.g. a date range picker. */
  actions?: ReactNode;
  className?: string;
}

/** Metric tabs over an area chart, as on an analytics overview. */
export function AnalyticsChartCard({
  metrics,
  defaultMetric,
  actions,
  className,
}: AnalyticsChartCardProps) {
  const [activeId, setActiveId] = useState(defaultMetric ?? metrics[0]?.id);
  const active = metrics.find((m) => m.id === activeId) ?? metrics[0];
  if (!active) return null;

  const data = active.data.map((d) => ({ date: d.date, values: { value: d.value } }));

  return (
    <div
      className={cn(
        "bg-bg-default overflow-hidden rounded-[20px] shadow-card ring-1 ring-navy-900/5",
        className,
      )}
    >
      <div className="border-border-subtle flex flex-wrap items-stretch justify-between border-b">
        <div role="tablist" className="scrollbar-hide flex overflow-x-auto">
          {metrics.map((m) => {
            const selected = m.id === active.id;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveId(m.id)}
                className={cn(
                  "border-border-subtle relative flex shrink-0 flex-col items-start gap-0.5 border-r px-5 py-3.5 text-left transition-colors sm:min-w-40",
                  "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-emphasis",
                  selected ? "bg-bg-default" : "bg-bg-muted/50 hover:bg-bg-muted",
                  "after:absolute after:inset-x-0 after:bottom-0 after:h-0.5",
                  selected && "after:bg-bg-inverted",
                )}
              >
                <span className="text-content-subtle flex items-center gap-1.5 text-sm">
                  <span
                    className={cn(
                      "size-2 rounded-sm bg-current",
                      m.colorClassName ?? "text-blue-500",
                      !selected && "opacity-40",
                    )}
                  />
                  {m.label}
                </span>
                <span className="text-content-emphasis text-xl font-semibold tabular-nums">
                  {m.total}
                </span>
              </button>
            );
          })}
        </div>
        {actions && <div className="flex items-center gap-2 p-3">{actions}</div>}
      </div>
      <div className="h-64 p-3 pt-5 sm:h-72 sm:p-5">
        <TimeSeriesChart
          key={active.id}
          data={data}
          series={[
            {
              id: "value",
              valueAccessor: (d) => d.values.value,
              colorClassName: active.colorClassName ?? "text-blue-500",
              isActive: true,
            },
          ]}
          tooltipBounds="clamp"
          tooltipContent={(d) => (
            <div className="px-3 py-2 text-sm">
              <p className="text-content-subtle">
                {d.date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
              </p>
              <p className="text-content-emphasis font-medium tabular-nums">
                {nFormatter(d.values.value, { full: true })} {active.label.toLowerCase()}
              </p>
            </div>
          )}
        >
          <Areas />
          <XAxis
            tickFormat={(d) =>
              d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
            }
          />
          <YAxis showGridLines tickFormat={(v) => nFormatter(v)} />
        </TimeSeriesChart>
      </div>
    </div>
  );
}

export type TopListTab = {
  id: string;
  label: string;
  items: TopListItem[];
};

export interface TopListCardProps {
  title: string;
  tabs: TopListTab[];
  /** Header label for the value column. */
  valueLabel?: string;
  limit?: number;
  barClassName?: string;
  className?: string;
}

/** Card with a title, sub-tabs (e.g. Countries / Cities) and a TopList. */
export function TopListCard({
  title,
  tabs,
  valueLabel = "Clicks",
  limit = 6,
  barClassName,
  className,
}: TopListCardProps) {
  const [tabId, setTabId] = useState(tabs[0]?.id);
  const tab = tabs.find((t) => t.id === tabId) ?? tabs[0];
  return (
    <div
      className={cn(
        "bg-bg-default flex flex-col rounded-[20px] shadow-card ring-1 ring-navy-900/5",
        className,
      )}
    >
      <div className="border-border-subtle flex items-center justify-between gap-3 border-b px-4 py-2.5">
        <h3 className="text-content-emphasis text-sm font-semibold">{title}</h3>
        {tabs.length > 1 && (
          <div role="tablist" className="bg-bg-muted flex rounded-full p-0.5 ring-1 ring-inset ring-navy-900/[0.06]">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={t.id === tab?.id}
                onClick={() => setTabId(t.id)}
                className={cn(
                  "rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
                  "outline-none focus-visible:ring-2 focus-visible:ring-border-emphasis",
                  t.id === tab?.id
                    ? "bg-bg-default text-content-emphasis shadow-sm"
                    : "text-content-subtle hover:text-content-emphasis",
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="text-content-subtle flex justify-between px-6 pb-1 pt-3 text-xs font-medium">
        <span>{tab?.label}</span>
        <span>{valueLabel}</span>
      </div>
      <TopList
        items={tab?.items ?? []}
        limit={limit}
        barClassName={barClassName}
        className="px-3 pb-3"
      />
    </div>
  );
}
