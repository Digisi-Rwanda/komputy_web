import { KomputyLogo } from "@/components/komputy/shared/komputy-logo";
import { SlideUp } from "@/components/marketing/atoms/slide-up";
import type { HeroContent } from "@/content/landing/hero";
import { linePath } from "@/lib/line-path";
import { cn } from "@/lib/utils";

// Sizes are multiples of --u (container width units of the laptop screen) so the screen keeps its proportions at any
// size; phones use a larger unit and fewer items so the text stays readable.
const u = (n: number) => `calc(var(--u) * ${n})`;

const badgeTone: Record<string, string> = {
  Approved: "bg-brand-50 text-brand-800 ring-brand-200",
  "In review": "bg-amber-50 text-amber-800 ring-amber-200",
  Preview: "bg-navy-50 text-navy-500 ring-navy-200",
};

const card =
  "rounded-lg bg-pure-white shadow-[0_1px_2px_rgba(11,45,77,0.06)] ring-1 ring-navy-100";

/** Mini Komputy workspace on the hero laptop: sidebar, top bar, KPI tiles with sparklines, provision chart, entities. */
export function HeroDashboard({ panel }: { panel: HeroContent["panel"] }) {
  const chart = linePath(panel.chart, 100, 40, 0.6);
  const [lastX, lastY] = chart
    .split(" ")
    .slice(-2)
    .map((n) => Number.parseFloat(n.replace(/^[ML]/, "")));
  return (
    <div
      role="img"
      aria-label="Komputy group workspace with ECL and lease runs for each entity"
      className="flex size-full bg-navy-50 text-left text-navy-900 [--u:1.5cqw] sm:[--u:1cqw]"
    >
      {/* Sidebar */}
      <div
        aria-hidden
        className="hidden shrink-0 flex-col bg-navy-900 sm:flex"
        style={{ width: u(17), padding: `${u(2)} ${u(1.4)}`, gap: u(0.6) }}
      >
        <KomputyLogo
          tone="light"
          className="[&>span:last-child]:text-[length:calc(var(--u)*1.7)] [&_svg]:size-[calc(var(--u)*2.8)]"
        />
        <div style={{ height: u(1.6) }} />
        {panel.nav.map((label, i) => (
          <span
            key={label}
            className={cn(
              "flex items-center rounded-md font-medium",
              i === 0
                ? "bg-pure-white/10 text-pure-white"
                : "text-pure-white/55",
            )}
            style={{
              fontSize: u(1.15),
              padding: `${u(0.75)} ${u(0.9)}`,
              gap: u(0.8),
            }}
          >
            <span
              className={cn(
                "shrink-0 rounded-[30%]",
                i === 0 ? "bg-brand-400" : "bg-pure-white/25",
              )}
              style={{ width: u(1.2), height: u(1.2) }}
            />
            {label}
          </span>
        ))}
      </div>

      <div aria-hidden className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <div
          className="flex items-center justify-between border-b border-navy-100 bg-pure-white"
          style={{ padding: `${u(1.3)} ${u(2.2)}`, gap: u(1) }}
        >
          <div className="flex min-w-0 items-center" style={{ gap: u(1) }}>
            <span
              className="truncate font-semibold"
              style={{ fontSize: u(1.6) }}
            >
              {panel.title}
            </span>
            <span
              className="shrink-0 rounded-full bg-brand-50 font-medium text-brand-800"
              style={{ fontSize: u(1.05), padding: `${u(0.35)} ${u(0.9)}` }}
            >
              {panel.caption}
            </span>
          </div>
          <div className="flex items-center" style={{ gap: u(1) }}>
            <span
              className="hidden rounded-md bg-navy-50 text-navy-400 sm:block"
              style={{
                fontSize: u(1.05),
                padding: `${u(0.5)} ${u(1)}`,
                width: u(14),
              }}
            >
              Search entities
            </span>
            <span
              className="flex items-center justify-center rounded-full bg-navy-800 font-semibold text-pure-white"
              style={{ width: u(2.6), height: u(2.6), fontSize: u(1) }}
            >
              AM
            </span>
          </div>
        </div>

        <div
          className="flex min-h-0 flex-1 flex-col"
          style={{ padding: u(2), gap: u(1.5) }}
        >
          {/* KPI tiles */}
          <div
            className="grid grid-cols-2 sm:grid-cols-3"
            style={{ gap: u(1.3) }}
          >
            {panel.kpis.map((k, i) => (
              <div
                key={k.label}
                className={cn(card, i === 2 && "hidden sm:block")}
                style={{ padding: u(1.4) }}
              >
                <p
                  className="truncate text-navy-500"
                  style={{ fontSize: u(1.1) }}
                >
                  {k.label}
                </p>
                <div
                  className="flex items-end justify-between"
                  style={{ gap: u(0.8), marginTop: u(0.4) }}
                >
                  <p
                    className="font-display truncate font-semibold"
                    style={{ fontSize: u(2.4), lineHeight: 1.1 }}
                  >
                    {k.value}
                  </p>
                  <svg
                    viewBox="0 0 40 14"
                    className="shrink-0 overflow-visible"
                    style={{ width: u(5.5), height: u(2) }}
                  >
                    <path
                      d={linePath(k.spark, 40, 14)}
                      fill="none"
                      stroke="#14B8A6"
                      strokeWidth={1.6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                </div>
                <p
                  className="truncate text-brand-700"
                  style={{ fontSize: u(1), marginTop: u(0.4) }}
                >
                  {k.delta}
                </p>
              </div>
            ))}
          </div>

          <div
            className="grid min-h-0 flex-1 grid-cols-1 sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]"
            style={{ gap: u(1.3) }}
          >
            {/* Provision chart */}
            <div
              className={cn(card, "hidden min-h-0 flex-col sm:flex")}
              style={{ padding: u(1.4) }}
            >
              <p className="text-navy-500" style={{ fontSize: u(1.1) }}>
                {panel.chartLabel}
              </p>
              <SlideUp
                delay={900}
                offset={8}
                className="relative min-h-0 flex-1"
                style={{ marginTop: u(1) }}
              >
                <svg
                  viewBox="0 -4 100 48"
                  preserveAspectRatio="none"
                  className="absolute inset-0 size-full overflow-visible"
                >
                  {[0, 1, 2, 3].map((g) => (
                    <line
                      key={g}
                      x1="0"
                      x2="100"
                      y1={g * 13.3}
                      y2={g * 13.3}
                      stroke="#DFECF3"
                      strokeWidth={1}
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
                  <path
                    d={`${chart} L100 44 L0 44 Z`}
                    fill="#14B8A6"
                    fillOpacity={0.12}
                  />
                  <path
                    d={chart}
                    fill="none"
                    stroke="#0D9488"
                    strokeWidth={2}
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
                {/* Current quarter marker, outside the stretched SVG so it stays round */}
                <span
                  className="absolute rounded-full bg-amber-400 ring-2 ring-pure-white"
                  style={{
                    left: `${lastX}%`,
                    top: `${((lastY + 4) / 48) * 100}%`,
                    width: u(1.2),
                    height: u(1.2),
                    transform: "translate(-50%,-50%)",
                  }}
                />
              </SlideUp>
            </div>

            {/* Entities */}
            <ul
              className={cn(card, "flex min-h-0 flex-col justify-around")}
              style={{ padding: `${u(0.4)} ${u(1.4)}` }}
            >
              {panel.rows.map((r, i) => (
                <SlideUp
                  key={r.label}
                  delay={700 + i * 120}
                  offset={6}
                  className={cn(
                    "flex items-center border-b border-navy-100 last:border-0",
                    i === 3 && "max-sm:hidden",
                  )}
                  style={{ gap: u(1), paddingBlock: u(0.9) }}
                >
                  <span
                    className="flex shrink-0 items-center justify-center rounded-md bg-navy-50 font-semibold text-navy-700"
                    style={{ width: u(2.8), height: u(2.8), fontSize: u(1) }}
                  >
                    {r.initials}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span
                      className="truncate font-medium"
                      style={{ fontSize: u(1.2) }}
                    >
                      {r.label}
                    </span>
                    <span
                      className="truncate text-navy-500"
                      style={{ fontSize: u(1) }}
                    >
                      {r.detail}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "shrink-0 rounded-full font-medium ring-1 ring-inset",
                      badgeTone[r.badge],
                    )}
                    style={{
                      fontSize: u(0.95),
                      padding: `${u(0.3)} ${u(0.8)}`,
                    }}
                  >
                    {r.badge}
                  </span>
                </SlideUp>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
