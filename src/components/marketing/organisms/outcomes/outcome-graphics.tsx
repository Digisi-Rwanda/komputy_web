/* Decorative floating cards behind the manifesto, one layer per outcome. Layout (left column, 530px gap, right column) mirrors dub.co. */
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

const card = "absolute rounded-lg border border-neutral-200 bg-white p-3 text-[0.625rem] text-neutral-600 shadow-sm";
const tile = "absolute flex size-12 items-center justify-center rounded-xl border border-neutral-200 bg-white text-xs font-semibold text-neutral-600";

function Frame({ left, right }: { left: ReactNode; right: ReactNode }) {
  return (
    <div className="absolute inset-0 flex">
      <div className="relative h-full grow">{left}</div>
      <div className="w-full max-w-[530px] shrink-0" />
      <div className="relative h-full grow">{right}</div>
    </div>
  );
}

function FileChip({ name, rows, className }: { name: string; rows: string; className: string }) {
  return (
    <div className={cn(card, "flex w-56 items-center gap-3", className)}>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-green-50 font-semibold text-green-700">XLSX</span>
      <div className="min-w-0">
        <p className="truncate text-xs font-medium text-neutral-800">{name}</p>
        <p className="text-neutral-500">{rows}</p>
      </div>
      <span className="ml-auto text-green-600">Uploaded</span>
    </div>
  );
}

/** Three uploads: PD, LGD and EAD workbooks. */
export function LinksGraphic() {
  return (
    <Frame
      left={
        <>
          <div className={cn(tile, "right-40 top-[30%] rotate-[-15deg]")}>PD</div>
          <div className={cn(tile, "right-20 top-1/4 rotate-[10deg]")}>LGD</div>
          <FileChip name="PD_snapshots_Sep.xlsx" rows="48,312 rows" className="right-12 top-[51%] rotate-[-3deg]" />
        </>
      }
      right={
        <>
          <div className={cn(tile, "left-20 top-[20%] rotate-[-10deg]")}>EAD</div>
          <FileChip name="LGD_recoveries.xlsx" rows="6,904 rows" className="left-8 top-[38%] rotate-[7deg]" />
          <FileChip name="EAD_schedule_Q3.xlsx" rows="48,312 rows" className="left-14 top-[52%] rotate-[-4deg]" />
        </>
      }
    />
  );
}

const checks = ["Opening balance", "Stage totals", "Segment totals", "Exposure to GL", "PD coverage", "ECL cap", "Movement bridge"];

/** Seven reconciliation checks, all passing. */
export function AnalyticsGraphic() {
  return (
    <Frame
      left={
        <>
          <div className={cn(tile, "right-32 top-[28%] rotate-[-12deg] text-green-600")}>7/7</div>
          <div className={cn(card, "right-12 top-[42%] w-56 rotate-[-4deg]")}>
            <p className="mb-2 text-xs font-medium text-neutral-800">Reconciliation · RUN 0142</p>
            {checks.slice(0, 4).map((c) => (
              <p key={c} className="flex justify-between py-0.5">
                {c}
                <span className="text-green-600">Passed</span>
              </p>
            ))}
          </div>
        </>
      }
      right={
        <div className={cn(card, "left-10 top-[30%] w-56 rotate-[6deg]")}>
          {checks.slice(4).map((c) => (
            <p key={c} className="flex justify-between py-0.5">
              {c}
              <span className="text-green-600">Passed</span>
            </p>
          ))}
          <p className="mt-2 border-t border-neutral-100 pt-2 font-medium text-neutral-800">All 7 checks passed</p>
        </div>
      }
    />
  );
}

/** 83% less time to month end provision. */
export function PartnersGraphic() {
  return (
    <Frame
      left={
        <div className={cn(card, "right-16 top-[40%] w-60 rotate-[-3deg]")}>
          <p className="mb-2 text-xs font-medium text-neutral-800">Time to month end provision</p>
          <p className="mb-1">Spreadsheets · 15 days</p>
          <div className="h-2 w-full rounded-full bg-neutral-300" />
          <p className="mb-1 mt-2">Komputy · 2.5 days</p>
          <div className="h-2 w-[17%] rounded-full bg-purple-500" />
        </div>
      }
      right={
        <>
          <div className={cn(tile, "left-24 top-[26%] w-20 rotate-[8deg] text-purple-600")}>-83%</div>
          <div className={cn(card, "left-8 top-[45%] w-52 rotate-[6deg]")}>
            <p className="text-xs font-medium text-neutral-800">Signed off · J. Habimana</p>
            <p className="text-neutral-500">Q3 2026 provisioning · 2 Oct 2026</p>
          </div>
        </>
      }
    />
  );
}
