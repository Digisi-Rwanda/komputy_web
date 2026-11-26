"use client";

import { Areas } from "@/components/charts/areas";
import { TimeSeriesChart } from "@/components/charts/time-series-chart";
import { XAxis } from "@/components/charts/x-axis";
import { YAxis } from "@/components/charts/y-axis";
import { compact } from "@/lib/format";

type Point = { date: Date; values: Record<string, number> };
export type ChartSeries = { id: string; label: string; color: string };

/** Area chart over dated points; series 1 is brand. `xFormat` labels the x ticks. */
export function LeaseChart({
  data,
  series,
  xFormat = (d) => String(d.getUTCFullYear()),
  yFormat = compact,
  height = "h-48",
}: {
  data: Point[];
  series: ChartSeries[];
  xFormat?: (d: Date) => string;
  yFormat?: (v: number) => string;
  height?: string;
}) {
  if (data.length < 2) return null;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-4 text-xs text-content-subtle">
        {series.map((s) => (
          <span key={s.id} className="flex items-center gap-1.5">
            <span className={`size-2 rounded-full bg-current ${s.color}`} />
            {s.label}
          </span>
        ))}
      </div>
      <div className={height}>
        <TimeSeriesChart
          data={data}
          series={series.map((s) => ({
            id: s.id,
            isActive: true,
            valueAccessor: (d) => d.values[s.id],
            colorClassName: s.color,
          }))}
          tooltipContent={(d) => (
            <div className="flex flex-col gap-1 px-3 py-2 text-xs">
              <span className="text-content-subtle">{xFormat(d.date)}</span>
              {series.map((s) => (
                <span key={s.id} className="flex justify-between gap-4">
                  <span>{s.label}</span>
                  <span className="tabular-nums text-content-emphasis">
                    {yFormat(d.values[s.id])}
                  </span>
                </span>
              ))}
            </div>
          )}
        >
          <YAxis showGridLines tickFormat={yFormat} />
          <XAxis tickFormat={xFormat} />
          <Areas />
        </TimeSeriesChart>
      </div>
    </div>
  );
}

/** Year label ("2027") to a chart date. */
export const yearDate = (y: string | number) =>
  new Date(Date.UTC(Number(y), 0, 1));
