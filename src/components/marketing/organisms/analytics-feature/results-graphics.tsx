"use client";

import { DonutChart } from "@/components/komputy/charts/donut-chart";
import { STAGE_BG, STAGE_FILL } from "@/components/komputy/ecl-run/ui";
import { StackedBars } from "@/components/komputy/charts/stacked-bars";
import { getEclTrend, getRun, getSegments } from "@/content/demo";
import { compact, delta, percent } from "@/lib/format";
import { cn } from "@/lib/utils";

const panel = "mx-auto w-full max-w-[560px] rounded-xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-6";

/** Exposure by stage donut for the signed off Q3 run. */
export function StageSplitGraphic() {
  const run = getRun("RUN-0142")!;
  return (
    <div className="flex size-full items-center">
      <div className={cn(panel, "flex items-center gap-6")}>
        <DonutChart
          size={140}
          title="Exposure by stage"
          data={run.stages.map((s) => ({ label: `Stage ${s.stage}`, value: s.share, fill: STAGE_FILL[s.stage] }))}
          center={
            <>
              <span className="text-base font-semibold text-neutral-900">{compact(run.totalEcl)}</span>
              <span className="text-xs text-neutral-500">Total ECL</span>
            </>
          }
        />
        <ul className="min-w-0 grow space-y-2 text-sm">
          {run.stages.map((s) => (
            <li key={s.stage} className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-neutral-600">
                <span className={cn("size-2 rounded-full", STAGE_BG[s.stage])} />
                Stage {s.stage}
              </span>
              <span className="font-medium text-neutral-900">{percent(s.share, 1)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Monthly ECL by stage. */
export function TrendGraphic() {
  return (
    <div className="flex size-full items-center">
      <div className={panel}>
        <StackedBars
          title="ECL by stage, Mar to Oct"
          data={getEclTrend()}
          x={(d) => d.month}
          format={compact}
          height={200}
          series={[
            { key: "s1", label: "Stage 1", value: (d) => d.s1, fill: "fill-brand-500", dot: "bg-brand-500" },
            { key: "s2", label: "Stage 2", value: (d) => d.s2, fill: "fill-amber-400", dot: "bg-amber-400" },
            { key: "s3", label: "Stage 3", value: (d) => d.s3, fill: "fill-red-500", dot: "bg-red-500" },
          ]}
        />
      </div>
    </div>
  );
}

/** Segment coverage table. */
export function SegmentsGraphic() {
  return (
    <div className="flex size-full items-center">
      <div className={cn(panel, "overflow-x-auto")}>
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-neutral-500">
            <tr>
              <th className="pb-2 font-medium">Segment</th>
              <th className="pb-2 text-right font-medium">Exposure</th>
              <th className="pb-2 text-right font-medium">ECL</th>
              <th className="pb-2 text-right font-medium">Coverage</th>
              <th className="pb-2 text-right font-medium">vs prior</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {getSegments().map((s) => (
              <tr key={s.segment}>
                <td className="py-2 font-medium text-neutral-900">{s.segment}</td>
                <td className="py-2 text-right text-neutral-600">{compact(s.exposure)}</td>
                <td className="py-2 text-right text-neutral-600">{compact(s.ecl)}</td>
                <td className="py-2 text-right text-neutral-600">{percent(s.coverage)}</td>
                <td className={cn("py-2 text-right", s.delta > 0 ? "text-red-600" : "text-green-600")}>{delta(s.delta)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
