import {
  ArrowDown,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { ArrowLink, Button } from "@/components/atoms/Button";
import { Eyebrow } from "@/components/atoms/Eyebrow";
import { Section, SectionHead } from "@/components/atoms/Section";
import { MiniChart } from "@/components/molecules/MiniChart";
import { Reveal } from "@/components/motion/Reveal";
import { ScrubWords } from "@/components/motion/ScrubWords";
import { AppSide, Bars, H, Laptop, MiniTable, Panel } from "./ui";
import { leases } from "@/lib/content/products/leases";
import { cn } from "@/lib/cn";

// TODO real data: every figure below is illustrative UI, not a customer's numbers.
const register = [
  [
    "LS-0042",
    "Kigali HQ, 3rd floor",
    "Property",
    "2024-2029",
    "RWF 412M",
    "Active",
  ],
  [
    "LS-0057",
    "Toyota Hilux fleet (6)",
    "Vehicles",
    "2025-2028",
    "RWF 96M",
    "Active",
  ],
  [
    "LS-0063",
    "Data centre racks",
    "Equipment",
    "2025-2030",
    "RWF 58M",
    "Draft",
  ],
  ["LS-0071", "Musanze branch", "Property", "2026-2031", "RWF 120M", "Review"],
  ["LS-0084", "Rubavu warehouse", "Property", "2026-2033", "RWF 205M", "Active"],
  ["LS-0090", "Branch ATMs (14)", "Equipment", "2026-2029", "RWF 37M", "Draft"],
] as const;
const dot = {
  Active: "bg-ok",
  Draft: "bg-mark",
  Review: "bg-s2",
} as const;

export function LeaseScreen() {
  return (
    <Laptop label="Komputy lease register preview">
      <AppSide
        items={[
          "Hub",
          "ECL",
          "Leases",
          "Register",
          "Journals",
          "Reports",
          "Settings",
        ]}
        active="Leases"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-[0.9em] p-[1.2em]">
        <div className="flex items-center justify-between text-[1.15em]">
          Lease register
          <span className="flex items-center gap-[0.6em] text-[0.75em] text-muted">
            148 leases
            <span className="bg-blue px-[0.6em] py-[0.25em] font-mono uppercase text-on-brand">
              + New lease
            </span>
          </span>
        </div>
        <div className="grid grid-cols-3 gap-[0.6em]">
          {[
            ["Lease liability", "RWF 2.86B"],
            ["Right-of-use assets", "RWF 2.41B"],
            ["Expiring in 12 months", "9"],
          ].map(([k, v]) => (
            <div key={k} className="border border-line p-[0.7em]">
              <div className="text-muted">{k}</div>
              <div className="mt-[0.3em] font-mono text-[1.25em]">{v}</div>
            </div>
          ))}
        </div>
        <div className="flex-1 border border-line">
          <div className="grid grid-cols-[0.8fr_1.8fr_0.9fr_0.9fr_0.9fr_0.8fr] gap-x-[0.6em] bg-wash px-[0.8em] py-[0.6em] text-blue">
            {["Lease", "Asset", "Class", "Term", "Liability", "Status"].map(
              (h) => (
                <span key={h}>{h}</span>
              ),
            )}
          </div>
          {register.map((r) => (
            <div
              key={r[0]}
              className="grid grid-cols-[0.8fr_1.8fr_0.9fr_0.9fr_0.9fr_0.8fr] gap-x-[0.6em] border-t border-line px-[0.8em] py-[0.75em] text-ink-2"
            >
              <span className="font-mono">{r[0]}</span>
              <span className="truncate">{r[1]}</span>
              <span>{r[2]}</span>
              <span className="font-mono">{r[3]}</span>
              <span className="font-mono">{r[4]}</span>
              <span className="flex items-center gap-[0.4em]">
                <span className={cn("size-[0.6em] rounded-full", dot[r[5]])} />
                {r[5]}
              </span>
            </div>
          ))}
        </div>
      </div>
    </Laptop>
  );
}

function Cell({
  n,
  title,
  text,
  blue,
  children,
}: {
  n: string;
  title: string;
  text: string;
  blue?: boolean;
  children: React.ReactNode;
}) {
  return (
    <article
      className={cn(
        "flex flex-col border",
        blue ? "border-blue bg-blue text-on-brand" : "border-line bg-paper",
      )}
    >
      <div className="flex items-start justify-between gap-4 p-6">
        <div>
          <p
            className={cn(
              "font-mono text-[1.1rem]",
              blue ? "text-on-brand/70" : "text-blue",
            )}
          >
            {n}
          </p>
          <h3 className="mt-2 font-display text-h3">{title}</h3>
          <p
            className={cn(
              "mt-2 text-[0.92rem]",
              blue ? "text-on-brand/80" : "text-ink-2",
            )}
          >
            {text}
          </p>
        </div>
        <span
          className={cn(
            "inline-flex size-7 shrink-0 items-center justify-center",
            blue ? "bg-on-brand/15" : "bg-blue text-on-brand",
          )}
        >
          <ArrowUpRight className="size-3.5" strokeWidth={2} aria-hidden />
        </span>
      </div>
      <div className="mt-auto px-6 pb-6">{children}</div>
    </article>
  );
}

/** Leases special section: three ways in + template download. */
export function LeaseIntake() {
  const s = leases.special;
  return (
    <Section id="intake" label={s.eyebrow} className="scroll-mt-[124px]">
      <SectionHead
        title={
          <>
            <Eyebrow tone="ochre">{s.eyebrow}</Eyebrow>
            <ScrubWords className="mt-5 font-display text-h2">
              <H h={s.title} />
            </ScrubWords>
          </>
        }
        intro={s.intro}
      />
      <Reveal stagger={0.1} className="mt-16 grid gap-4 lg:grid-cols-3">
        <Cell
          n="01"
          title="Enter manually"
          text="A guided form for one lease, step by step, with checks as you type."
        >
          <ol className="flex justify-between border-b border-line pb-5 text-[0.75rem]">
            {["Contract", "Terms", "Payments", "Rate", "Review"].map((x, i) => (
              <li key={x} className="flex flex-col items-center gap-2">
                <span
                  className={cn(
                    "inline-flex size-4 items-center justify-center rounded-full border",
                    i < 2
                      ? "border-blue bg-blue text-on-brand"
                      : "border-line-blue bg-paper",
                  )}
                >
                  {i < 2 && (
                    <Check className="size-2.5" strokeWidth={3} aria-hidden />
                  )}
                </span>
                {x}
              </li>
            ))}
          </ol>
          <p className="mt-5 text-[0.85rem] text-ink-2">Commencement date</p>
          <div className="mt-2 flex items-center justify-between border border-line px-3 py-2.5 font-mono text-[0.85rem]">
            01/07/2026
            <CalendarDays
              className="size-4 text-muted"
              strokeWidth={1.5}
              aria-hidden
            />
          </div>
        </Cell>
        <Cell
          blue
          n="02"
          title="Upload contracts"
          text="Drop PDFs or scans. Key terms are extracted and shown with the page they came from."
        >
          <div className="grid grid-cols-[0.8fr_1.2fr] bg-paper text-ink">
            <div className="flex flex-col gap-2 border-r border-line p-3">
              {[90, 70, 85, 60].map((w, i) => (
                <span
                  key={i}
                  className={cn("h-1.5", i === 2 ? "bg-[#EDCB73]" : "bg-line")}
                  style={{ width: `${w}%` }}
                />
              ))}
              <span className="mt-2 h-1.5 w-3/4 bg-line" />
              <span className="h-1.5 w-1/2 bg-line" />
            </div>
            <ul className="flex flex-col gap-3 p-3 font-mono text-[0.72rem]">
              {[
                ["Monthly rent", "RWF 4,500,000"],
                ["Term", "60 months"],
                ["Escalation", "5% yearly"],
              ].map(([k, v]) => (
                <li key={k}>
                  <span className="flex items-center gap-2 text-ink-2">
                    {k} <span className="text-blue">p.4</span>{" "}
                    <span className="size-1.5 rounded-full bg-ok" />
                  </span>
                  {v}
                </li>
              ))}
            </ul>
          </div>
        </Cell>
        <Cell
          n="03"
          title="Import a spreadsheet"
          text="Any layout. Columns are matched for you; fix errors inline."
        >
          <MiniTable
            rows={[
              ["Your column", "Komputy field", ""],
              [
                "Start date",
                "Commencement",
                <Check
                  key="a"
                  className="size-3.5 text-blue"
                  aria-label="matched"
                />,
              ],
              [
                "Monthly pmt",
                "Payment amount",
                <Check
                  key="b"
                  className="size-3.5 text-blue"
                  aria-label="matched"
                />,
              ],
              [
                "Landlord",
                "Lessor",
                <Check
                  key="c"
                  className="size-3.5 text-blue"
                  aria-label="matched"
                />,
              ],
              [
                "Rate",
                <span key="d" className="text-[#8A6205]">
                  Choose field
                </span>,
                "",
              ],
            ]}
          />
        </Cell>
      </Reveal>
      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono text-tag uppercase text-ink-2">
          AI extraction is off by default · A person confirms every field
        </p>
        {/* TODO real file */}
        <ArrowLink href={s.download.href} download>
          {s.download.label}
        </ArrowLink>
      </div>
    </Section>
  );
}

/** Feature panels, one per leases.features.items entry (same order). */
export const leasePanels = [
  <Panel
    key="review"
    title="Contract review"
    aside={
      <span className="font-mono text-[0.7rem] uppercase text-muted">
        4 of 6 confirmed
      </span>
    }
  >
    <div className="grid gap-5 md:grid-cols-[1fr_1.25fr]">
      <div className="border border-line p-4">
        <div className="flex items-center justify-between font-mono text-[0.72rem] text-ink-2">
          <ChevronLeft className="size-4" aria-hidden /> Page 4 / 12{" "}
          <ChevronRight className="size-4" aria-hidden />
        </div>
        <p className="mt-4 text-[0.8rem]">
          Lease agreement · Kigali Heights, Unit 5B
        </p>
        <div className="mt-4 flex flex-col gap-2">
          {[95, 80, 88, 60].map((w, i) => (
            <span
              key={i}
              className="h-1.5 bg-line"
              style={{ width: `${w}%` }}
            />
          ))}
        </div>
        <p className="mt-4 border-l-2 border-blue bg-wash p-2.5 text-[0.8rem]">
          The Lessee shall pay a monthly rent of RWF 4,500,000 …
        </p>
        <div className="mt-4 flex flex-col gap-2">
          {[90, 70].map((w, i) => (
            <span
              key={i}
              className="h-1.5 bg-line"
              style={{ width: `${w}%` }}
            />
          ))}
        </div>
      </div>
      <div>
        <p className="text-[0.85rem]">Extracted terms</p>
        <MiniTable
          className="mt-3"
          hl={3}
          rows={[
            ["Term", "Value", "Page"],
            ["Lessor", "Kigali Heights Ltd", "p.1"],
            ["Commencement", "01/07/2026", "p.2"],
            ["Term", "60 months", "p.2"],
            ["Monthly rent", "RWF 4,500,000", "p.4"],
            ["Escalation", "5% yearly", "p.4"],
            ["Extension option", "5 years", "p.7"],
          ]}
        />
      </div>
    </div>
    <div className="mt-6 flex justify-end">
      <Button tabIndex={-1} aria-hidden className="pointer-events-none h-10">
        Approve lease
      </Button>
    </div>
  </Panel>,
  <Panel key="mods" title="LS-0042 · Modification">
    <MiniTable
      rows={[
        ["", "Before", "After"],
        ["Monthly rent", "RWF 4,500,000", "RWF 4,950,000"],
        ["End date", "30/06/2029", "30/06/2031"],
        ["Discount rate", "14.0%", "15.5%"],
        ["Liability", "RWF 412M", "RWF 503M"],
        ["ROU asset", "RWF 388M", "RWF 479M"],
      ]}
    />
    <ol className="mt-6 flex flex-col gap-3 border-l border-line-blue pl-5 text-[0.85rem]">
      {[
        "01/07/2024 · Commencement",
        "01/01/2026 · Rent review +10%",
        "01/07/2026 · Extended to 2031",
      ].map((x) => (
        <li key={x} className="relative text-ink-2">
          <span
            className="absolute top-1.5 -left-[24.5px] size-2 bg-blue"
            aria-hidden
          />
          {x}
        </li>
      ))}
    </ol>
  </Panel>,
  <Panel key="maturity" title="Maturity analysis · undiscounted">
    <Bars
      rows={[
        ["< 1 yr", 78],
        ["1-2 yrs", 52],
        ["2-5 yrs", 36],
        ["> 5 yrs", 14],
      ]}
    />
    <MiniTable
      className="mt-6"
      rows={[
        ["Band", "Cash flows", "Leases"],
        ["< 1 yr", "RWF 684M", "148"],
        ["1-2 yrs", "RWF 611M", "131"],
        ["2-5 yrs", "RWF 1.32B", "96"],
        ["> 5 yrs", "RWF 402M", "22"],
      ]}
    />
  </Panel>,
  <Panel
    key="entities"
    title="Register · all entities"
    aside={
      <span className="font-mono text-[0.7rem] uppercase text-muted">
        Reporting in RWF
      </span>
    }
  >
    <MiniTable
      rows={[
        ["Entity", "Leases", "Currency", "Liability (RWF)"],
        ["Komputy Bank Rwanda", "92", "RWF", "1,840,000,000"],
        ["KB Uganda", "31", "UGX", "612,000,000"],
        ["KB Kenya", "19", "KES", "318,000,000"],
        ["KB Tanzania", "6", "USD", "94,000,000"],
      ]}
    />
    <p className="mt-6 font-mono text-tag uppercase text-muted">
      Liability by entity, last 6 months
    </p>
    <MiniChart
      className="mt-3 h-28 w-full"
      series={[
        [18, 18.2, 18.1, 18.4, 18.3, 18.4],
        [5.6, 5.8, 5.9, 6.0, 6.1, 6.1],
        [2.9, 3.0, 3.1, 3.1, 3.2, 3.2],
      ]}
    />
  </Panel>,
];

/** Report thumbnails, one per leases.reports.items entry. */
export const leaseReports = [
  <div key="je">
    <p className="mb-3 inline-block bg-wash px-2 py-1 font-mono text-[0.7rem] uppercase text-blue">
      June 2026
    </p>
    <MiniTable
      rows={[
        ["Account", "Debit", "Credit"],
        ["Dr Interest expense", "4,500,000", ""],
        ["Cr Lease liability", "", "4,500,000"],
        ["Dr Depreciation", "2,000,000", ""],
        ["Cr ROU asset", "", "2,000,000"],
      ]}
    />
  </div>,
  <div key="sched">
    <MiniChart
      dots
      className="h-24 w-full"
      series={[[25, 23.6, 22.1, 20.6, 19, 17.3, 15.6, 13.8]]}
    />
    <MiniTable
      className="mt-3"
      rows={[
        ["Period", "Opening", "Interest", "Closing"],
        ["Q1 2026", "25,000,000", "875,000", "21,375,000"],
        ["Q2 2026", "21,375,000", "748,000", "17,623,000"],
      ]}
    />
  </div>,
  <div key="mat" className="pt-4">
    <Bars
      rows={[
        ["< 1 yr", 78],
        ["1-2 yrs", 52],
        ["2-5 yrs", 36],
        ["> 5 yrs", 14],
      ]}
    />
    <p className="mt-6 flex items-center gap-2 font-mono text-[0.7rem] uppercase text-muted">
      <ArrowDown className="size-3" aria-hidden /> Undiscounted, by band
    </p>
  </div>,
];
