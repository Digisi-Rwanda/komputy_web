import { ArrowDown, ArrowUpRight } from "lucide-react";
import { ButtonLink } from "@/components/atoms/Button";
import { Eyebrow } from "@/components/atoms/Eyebrow";
import { Section, SectionHead } from "@/components/atoms/Section";
import { MiniChart } from "@/components/molecules/MiniChart";
import { Reveal } from "@/components/motion/Reveal";
import { ScrubWords } from "@/components/motion/ScrubWords";
import { AppSide, Bars, H, Laptop, MiniTable, Panel } from "./ui";
import { ecl, methodology } from "@/lib/content/products/ecl";
import { cn } from "@/lib/cn";

// TODO real data: every figure below is illustrative UI, not a customer's numbers.
const staging = [
  ["Retail", "RWF 1.2B", "72%", "20%", "8%", "RWF 412M", 78],
  ["SME", "RWF 780M", "70%", "22%", "8%", "RWF 221M", 52],
  ["Corporate", "RWF 2.1B", "66%", "26%", "8%", "RWF 628M", 90],
  ["Mortgage", "RWF 640M", "62%", "28%", "10%", "RWF 198M", 34],
] as const;

export function EclScreen() {
  return (
    <Laptop label="Komputy ECL run results preview">
      <AppSide
        items={[
          "Hub",
          "ECL",
          "Runs",
          "Results",
          "Leases",
          "Reports",
          "Settings",
        ]}
        active="ECL"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-[0.9em] p-[1.2em]">
        <div className="flex items-center gap-[0.7em] text-[1.15em]">
          Run #24 · Q3 2026
          <span className="bg-blue px-[0.5em] py-[0.15em] font-mono text-[0.68em] uppercase text-on-brand">
            Approved
          </span>
          <span className="font-mono text-[0.8em] text-muted">v3</span>
        </div>
        <div className="flex gap-[1.4em] border-b border-line text-muted">
          {["Summary", "Staging", "Scenarios", "Overlays", "Evidence"].map(
            (t) => (
              <span
                key={t}
                className={cn(
                  "pb-[0.5em]",
                  t === "Staging" && "-mb-px border-b-2 border-blue text-blue",
                )}
              >
                {t}
              </span>
            ),
          )}
        </div>
        <div className="grid grid-cols-[2.6fr_1fr] gap-[0.7em]">
          <div className="border border-line p-[0.8em]">
            Staging by segment
            <div className="mt-[0.8em] grid grid-cols-[1.2fr_1fr_0.6fr_0.6fr_0.6fr_1fr_1fr] gap-x-[0.5em] gap-y-[0.9em] font-mono text-[0.85em] text-ink-2">
              {["Segment", "Exposure", "S1", "S2", "S3", "ECL", ""].map(
                (h, i) => (
                  <span key={i} className="text-muted">
                    {h}
                  </span>
                ),
              )}
              {staging.map((r) => [
                ...r.slice(0, 6).map((c, i) => <span key={r[0] + i}>{c}</span>),
                <span key={r[0] + "b"} className="self-center bg-wash">
                  <span
                    className="block h-[0.7em] bg-blue"
                    style={{ width: `${r[6]}%` }}
                  />
                </span>,
              ])}
            </div>
          </div>
          <div className="flex flex-col border border-line p-[0.8em]">
            Coverage ratio
            <span className="mt-[0.4em] font-mono text-[1.8em]">2.4%</span>
            <MiniChart
              className="mt-auto h-[4.5em] w-full"
              series={[[10, 14, 12, 18, 17, 22, 26]]}
            />
          </div>
        </div>
        <div className="grid flex-1 grid-cols-3 gap-[0.7em]">
          {(
            [
              ["Base", "50%", "RWF 3.41B", 62],
              ["Upside", "20%", "RWF 3.02B", 48],
              ["Downside", "30%", "RWF 4.36B", 86],
            ] as const
          ).map(([n, w, v, b]) => (
            <div key={n} className="flex flex-col border border-line p-[0.8em]">
              <span className="flex justify-between">
                {n} <span className="font-mono text-muted">{w}</span>
              </span>
              <span className="mt-[0.4em] font-mono text-[1.2em]">{v}</span>
              <span className="mt-auto h-[0.6em] bg-wash">
                <span className="block h-full bg-blue-soft" style={{ width: `${b}%` }} />
              </span>
            </div>
          ))}
        </div>
      </div>
    </Laptop>
  );
}

/** ECL special section: methodology as editorial rows + download. */
export function EclMethodology() {
  const s = ecl.special;
  return (
    <Section id="methodology" label="Methodology" className="scroll-mt-[124px]">
      <SectionHead
        title={
          <>
            <Eyebrow tone="coral">{s.eyebrow}</Eyebrow>
            <ScrubWords className="mt-5 font-display text-h2">
              <H h={s.title} />
            </ScrubWords>
          </>
        }
        intro={
          <>
            {s.intro}
            <span className="mt-6 block">
              {/* TODO real file */}
              <ButtonLink href={s.download.href} variant="outline" download>
                {s.download.label}
                <ArrowDown className="size-4" strokeWidth={1.75} aria-hidden />
              </ButtonLink>
            </span>
          </>
        }
      />
      <Reveal as="ol" stagger={0.06} className="mt-16 border-t border-line">
        {methodology.map((m, i) => (
          <li
            key={m.title}
            className="group grid gap-3 border-b border-l-2 border-b-line border-l-transparent py-6 transition-colors duration-300 hover:border-l-blue hover:bg-wash sm:grid-cols-[4rem_1fr] lg:grid-cols-[5rem_1.1fr_1.6fr_9rem] lg:items-center lg:gap-8 lg:pr-4"
          >
            <span className="pl-4 font-mono text-[1.6rem] leading-none text-coral group-hover:text-coral-ink">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3 className="font-display text-h3 max-sm:pl-4">{m.title}</h3>
            <p className="max-w-[52ch] text-[0.95rem] text-ink-2 max-lg:pl-4 sm:col-start-2 lg:col-start-auto lg:pl-0">
              {m.text}
            </p>
            <span className="justify-self-start bg-gutter px-2 py-1 font-mono text-[0.7rem] uppercase text-ink-2 max-lg:ml-4 sm:col-start-2 lg:col-start-auto lg:justify-self-end">
              {m.tag}
            </span>
          </li>
        ))}
      </Reveal>
    </Section>
  );
}

const moves = [
  ["Opening", 4.35, 0, true],
  ["New loans", 0.21, 4.35],
  ["Repayments", -0.18, 4.56],
  ["Stage transfers", 0.09, 4.38],
  ["Model changes", -0.11, 4.47],
  ["Macro update", -0.15, 4.36],
  ["Closing", 4.21, 0, true],
] as const;

function Waterfall({ compact }: { compact?: boolean }) {
  // axis starts at 3.6B so the movements are visible next to the totals
  const floor = 3.6, span = 1.1;
  return (
    <div
      className={cn(
        "grid grid-cols-7 items-end gap-2",
        compact ? "h-36" : "h-52",
      )}
    >
      {moves.map(([n, v, base, total]) => {
        const lo = total ? 0 : Math.min(base, base + v) - floor;
        const h = total ? v - floor : Math.abs(v);
        return (
          <div key={n} className="relative flex h-full flex-col justify-end">
            <span
              className={cn(
                "absolute inset-x-0",
                total
                  ? "bg-blue"
                  : v > 0
                    ? "bg-blue-soft"
                    : "border border-dashed border-blue-soft bg-wash",
              )}
              style={{
                bottom: `${(lo / span) * 100}%`,
                height: `${(h / span) * 100}%`,
              }}
            />
            <span
              className="absolute inset-x-0 text-center font-mono text-[0.62rem] text-ink"
              style={{
                bottom: `calc(${((lo + h) / span) * 100}% + 4px)`,
              }}
            >
              {total ? `${v}B` : `${v > 0 ? "+" : ""}${v.toFixed(2)}B`}
            </span>
          </div>
        );
      })}
      {!compact &&
        moves.map(([n]) => (
          <span
            key={n + "l"}
            className="hidden text-center text-[0.68rem] leading-tight text-muted sm:block"
          >
            {n}
          </span>
        ))}
    </div>
  );
}

const Up = () => <span className="text-ok">▲</span>;
const Down = () => <span className="text-bad">▼</span>;

/** Feature panels, one per ecl.features.items entry (same order). */
export const eclPanels = [
  <Panel
    key="compare"
    title="Compare · Run #23 (Q2) vs Run #24 (Q3)"
    aside={<ArrowUpRight className="size-4 text-blue" aria-hidden />}
  >
    <p className="text-[0.9rem]">ECL movement</p>
    <div className="mt-8">
      <Waterfall />
    </div>
    <p className="mt-8 text-[0.9rem]">By segment</p>
    <MiniTable
      className="mt-3"
      rows={[
        ["Segment", "Q2", "Q3", "Change"],
        [
          "Corporate",
          "RWF 1.82B",
          "RWF 1.86B",
          <>
            <Up /> +0.04B
          </>,
        ],
        [
          "SME",
          "RWF 1.21B",
          "RWF 1.09B",
          <>
            <Down /> −0.12B
          </>,
        ],
        [
          "Retail",
          "RWF 0.92B",
          "RWF 0.94B",
          <>
            <Up /> +0.02B
          </>,
        ],
        [
          "Microfinance",
          "RWF 0.40B",
          "RWF 0.32B",
          <>
            <Down /> −0.08B
          </>,
        ],
      ]}
    />
  </Panel>,
  <Panel
    key="overrides"
    title="Overrides · Run #24"
    aside={
      <span className="font-mono text-[0.7rem] uppercase text-muted">
        3 pending
      </span>
    }
  >
    <MiniTable
      hl={0}
      rows={[
        ["Account", "Field", "From → To", "Reason", "Status"],
        ["LN-20418", "Stage", "1 → 2", "Restructured in Aug", "Approved"],
        ["LN-11873", "LGD", "45% → 60%", "Collateral revalued", "Pending"],
        ["SME pool", "Overlay", "+RWF 40M", "Sector stress", "Pending"],
        ["LN-09952", "Stage", "2 → 1", "Cured, 6 months", "Approved"],
        ["LN-30127", "PD", "4.1% → 6%", "Rating downgrade", "Pending"],
      ]}
    />
    <div className="mt-6 flex items-center gap-3 border border-line p-4 text-[0.85rem]">
      <span className="inline-flex size-9 items-center justify-center bg-wash font-mono text-[0.75rem] text-blue">
        MK
      </span>
      <span className="flex-1 text-ink-2">
        Override LN-20418 approved by J. Niyonzima · 14 Oct 2026, 16:02
      </span>
    </div>
  </Panel>,
  <Panel key="segments" title="Portfolio segmentation">
    <div className="grid gap-6 sm:grid-cols-2">
      <div>
        <p className="font-mono text-tag uppercase text-muted">
          Exposure by segment
        </p>
        <div className="mt-4">
          <Bars
            rows={[
              ["Corporate", 88],
              ["SME", 54],
              ["Retail", 42],
              ["Mortgage", 30],
              ["Micro", 16],
            ]}
          />
        </div>
      </div>
      <div>
        <p className="font-mono text-tag uppercase text-muted">
          Lifetime PD curve
        </p>
        <MiniChart
          className="mt-4 h-32 w-full"
          series={[
            [2, 5, 9, 12, 15, 17, 19],
            [1, 3, 5, 7, 9, 10, 11],
            [0.5, 1, 2, 3, 4, 5, 5.5],
          ]}
        />
      </div>
    </div>
    <MiniTable
      className="mt-6"
      rows={[
        ["Segment", "PD 12m", "LGD", "CCF"],
        ["Corporate", "1.8%", "38%", "60%"],
        ["SME", "4.6%", "52%", "75%"],
        ["Retail", "3.2%", "61%", "n/a"],
      ]}
    />
  </Panel>,
  <Panel key="reports" title="Reports · Run #24">
    <ul className="flex flex-col">
      {[
        "IFRS 7 credit risk note",
        "ECL movement table",
        "Staging analysis",
        "Scenario sensitivity",
        "Evidence pack (zip)",
      ].map((r, i) => (
        <li
          key={r}
          className="flex items-center justify-between gap-4 border-b border-line py-3.5 text-[0.9rem]"
        >
          {r}
          <span
            className={cn(
              "font-mono text-[0.7rem] uppercase",
              i < 3 ? "text-ok" : "text-muted",
            )}
          >
            {i < 3 ? "Ready" : "Generating"}
          </span>
        </li>
      ))}
    </ul>
  </Panel>,
];

/** Report thumbnails, one per ecl.reports.items entry. */
export const eclReports = [
  <MiniTable
    key="note"
    rows={[
      ["Segment", "ECL (RWF)", "%"],
      ["Corporate", "1,245,000,000", "35.2%"],
      ["SME", "1,102,000,000", "31.1%"],
      ["Retail", "875,000,000", "24.7%"],
      ["Microfinance", "295,000,000", "8.3%"],
      ["Total", "3,517,000,000", "100%"],
    ]}
  />,
  <div key="move" className="pt-6">
    <Waterfall compact />
  </div>,
  <div key="stage" className="flex h-full items-end gap-6">
    {[
      [44, 26, 12],
      [40, 30, 16],
      [36, 32, 22],
    ].map((c, i) => (
      <div key={i} className="flex flex-1 flex-col items-center gap-2">
        <div className="flex h-36 w-full flex-col justify-end">
          {c.map((v, j) => (
            <span
              key={j}
              className={["bg-line-blue", "bg-blue-soft", "bg-blue"][j]}
              style={{ height: `${v}%` }}
            />
          ))}
        </div>
        <span className="font-mono text-[0.7rem] text-muted">Q{i + 1}</span>
      </div>
    ))}
    <ul className="flex flex-col gap-2 self-center font-mono text-[0.68rem] text-ink-2">
      {["Stage 3", "Stage 2", "Stage 1"].map((s, j) => (
        <li key={s} className="flex items-center gap-2">
          <span
            className={cn(
              "size-2.5",
              ["bg-line-blue", "bg-blue-soft", "bg-blue"][2 - j],
            )}
          />
          {s}
        </li>
      ))}
    </ul>
  </div>,
];
