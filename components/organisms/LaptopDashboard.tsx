import { BarChart3, FileText, LayoutGrid, LineChart, Settings } from "lucide-react";
import { MiniChart } from "@/components/molecules/MiniChart";
import { cn } from "@/lib/cn";

const side = [
  { icon: LayoutGrid, label: "Hub" },
  { icon: LineChart, label: "ECL", active: true },
  { icon: FileText, label: "Leases" },
  { icon: BarChart3, label: "Reports" },
  { icon: Settings, label: "Settings" },
];
const kpis = [
  { k: "Total ECL", v: "RWF 4.21B", d: "▼ −3.2%" },
  { k: "Stage 1", v: "82%" },
  { k: "Stage 2", v: "13%" },
  { k: "Stage 3", v: "5%" },
];
const segs = [
  ["Retail", 72],
  ["SME", 40],
  ["Corporate", 26],
  ["Mortgage", 18],
] as const;

/** Real-HTML product screen inside a CSS laptop frame (crisp at any size, no screenshot). */
export function LaptopDashboard({ className }: { className?: string }) {
  return (
    <div className={cn("relative w-full", className)} aria-label="Komputy ECL dashboard preview" role="img">
      <div className="rounded-t-[14px] border border-[#1b1d22] bg-[#0e0f12] p-[1.6%] pb-[2.2%] shadow-[0_30px_60px_-30px_rgb(10_20_51/0.45)]">
        <div className="flex aspect-[16/10] overflow-hidden rounded-[3px] bg-paper text-[clamp(7px,0.72vw,11px)] text-ink">
          <aside className="flex w-[15%] flex-col gap-[0.3em] border-r border-line bg-gutter px-[0.8em] py-[1em]">
            {side.map(({ icon: I, label, active }) => (
              <span key={label} className={cn("flex items-center gap-[0.6em] px-[0.5em] py-[0.55em]", active && "border-l-2 border-blue bg-wash text-blue")}>
                <I className="size-[1.3em]" strokeWidth={1.75} aria-hidden />
                {label}
              </span>
            ))}
          </aside>
          <div className="flex flex-1 flex-col gap-[0.9em] p-[1.2em]">
            <div className="flex items-center gap-[0.7em] text-[1.15em]">
              ECL · Q3 2026 run
              <span className="bg-blue px-[0.5em] py-[0.15em] font-mono text-[0.68em] uppercase text-on-brand">Approved</span>
            </div>
            <div className="grid grid-cols-4 gap-[0.6em]">
              {kpis.map((x) => (
                <div key={x.k} className="border border-line p-[0.7em]">
                  <div className="text-muted">{x.k}</div>
                  <div className="mt-[0.3em] font-mono text-[1.25em]">{x.v}</div>
                  {x.d && <div className="font-mono text-[0.85em] text-ok">{x.d}</div>}
                </div>
              ))}
            </div>
            <div className="grid flex-1 grid-cols-[1.3fr_1fr] gap-[0.6em]">
              <div className="flex flex-col border border-line p-[0.8em]">
                ECL by scenario
                <MiniChart className="mt-[0.5em] h-full w-full flex-1" series={[[20, 28, 26, 34, 33, 41, 44, 52], [14, 18, 22, 21, 27, 29, 33, 37], [8, 10, 13, 15, 17, 19, 22, 24]]} />
              </div>
              <div className="border border-line p-[0.8em]">
                Staging by segment
                <ul className="mt-[1em] flex flex-col gap-[0.9em]">
                  {segs.map(([n, v]) => (
                    <li key={n} className="grid grid-cols-[4.8em_1fr] items-center gap-[0.6em] text-muted">
                      {n}
                      <span className="h-[0.7em] bg-wash">
                        <span className="block h-full bg-blue" style={{ width: `${v}%` }} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* base */}
      <div className="relative -mx-[6%] h-[1.1vw] min-h-2 rounded-b-[10px] bg-gradient-to-b from-[#d9dce1] to-[#a9adb4]">
        <span className="absolute top-0 left-1/2 h-1/2 w-[14%] -translate-x-1/2 rounded-b-md bg-[#c2c5cb]" />
      </div>
    </div>
  );
}
