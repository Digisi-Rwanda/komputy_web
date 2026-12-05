"use client";
import { useState } from "react";
import { Download, Info } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/app/atoms/Button";
import { Label } from "@/components/app/atoms/Misc";
import { Pagination, Segmented } from "@/components/app/molecules/Controls";
import {
  C,
  CurveChart,
  Heatmap,
  MiniBars,
  Sankey,
  fmtPct,
  shade,
} from "@/components/app/charts";
import type { PdData } from "./PdScreen";
import { LoansTable } from "./PdScreen";
import { Chip, TD, TH, csv, downloadText } from "./parts";

const STEPS = [
  ["0", "Observed"],
  ["1", "1 · 2 · % & cure"],
  ["3", "3 · Normalize"],
  ["4", "4 · Powers"],
  ["5", "5-6 · Dataset"],
  ["7", "7 · Final output"],
] as const;
type Step = (typeof STEPS)[number][0];
const STAGES = ["Stage 1", "Stage 2", "Stage 3"];
const COLORS = [C.s1, C.s2, C.s3];
const box = "border border-line bg-white";
const mono = "font-mono text-[0.68rem] tracking-[0.05em] text-body uppercase";

export function PdTerms({
  data,
  initialStep,
}: {
  data: PdData;
  initialStep: string | null;
}) {
  const [step, setStep] = useState<Step>(
    STEPS.find((s) => s[0] === initialStep)?.[0] ?? "0",
  );
  const [month, setMonth] = useState(12);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 p-4">
      <div className={box}>
        <div className="flex flex-wrap items-center gap-3 px-4 py-3">
          <Label
            as="h3"
            className="font-ui text-base font-medium tracking-normal normal-case"
          >
            PD term structure
          </Label>
          <span className={cn(mono, "ml-auto text-ink tabular-nums")}>
            {data.period} · {data.segment} · Steps 1-7
          </span>
        </div>
        <div className="overflow-x-auto px-4">
          <Segmented
            label="Step"
            value={step}
            onChange={setStep}
            items={STEPS.map(([value, label]) => ({ value, label }))}
            className="flex w-full min-w-[40rem] [&>button]:flex-1 [&>button]:whitespace-nowrap"
          />
        </div>
        <div className="p-4">
          {step === "0" && <Observed data={data} />}
          {step === "1" && <Percentages data={data} />}
          {step === "3" && <Normalized data={data} />}
          {step === "4" && (
            <div className="max-w-md">
              <Powers data={data} month={month} setMonth={setMonth} />
            </div>
          )}
          {step === "5" && (
            <>
              <p className="mb-4 max-w-3xl font-ui text-sm text-body">
                <b className="font-medium text-ink">Steps 5-6.</b> Each monthly
                power becomes one row per starting stage: [Segment, Month,
                Transition] with the probability of being in Stage 1, 2 or 3
                that month.
              </p>
              <TermTable data={data} month={month} />
            </>
          )}
        </div>
      </div>
      {step === "0" && (
        <LoansTable
          rows={data.loans}
          total={data.loansTotal}
          caption={`${data.period} · ${data.segment}`}
          title={
            <div className="flex items-center gap-3 border-b border-line px-4 py-3">
              <Label
                as="h3"
                className="font-ui text-base font-medium tracking-normal normal-case"
              >
                Loan-level preview
              </Label>
            </div>
          }
        />
      )}
      {step === "7" && <Final data={data} month={month} setMonth={setMonth} />}
    </div>
  );
}

function Observed({ data }: { data: PdData }) {
  const m = data.matrix;
  const cells = m.rows.map((r) =>
    r.cells.map(([pct, amt, n]) => ({
      p: pct / 100,
      amount: amt * 1e6,
      count: n,
    })),
  );
  const right = [
    ...STAGES.map((s, i) => ({ label: `S${i + 1}`, color: COLORS[i] })),
    { label: "OFF", color: C.off },
  ];
  const flows = m.rows
    .flatMap((r, i) =>
      r.cells.map(([, , n], j) => ({ from: i, to: j, value: n })),
    )
    .filter((f) => f.value > 0);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <div className="min-w-0">
        <p className="flex flex-wrap items-baseline gap-x-4 font-ui text-sm text-ink">
          Money-weighted transitions pooled over the history, including loans
          that left the book (Offbooks).
        </p>
        <div className="mt-5">
          <Heatmap
            title={`Observed transition matrix, ${data.segment}`}
            rows={STAGES}
            cols={m.cols}
            cells={cells}
            selected={[1, 2]}
            caption="Cell = P(row → col) next month · rows sum to 100%"
          />
        </div>
      </div>
      <div className="grid content-start gap-0 lg:border-l lg:border-line lg:pl-5">
        <dl className="font-mono [&>div]:border-b [&>div]:border-line [&>div]:py-2.5">
          <div>
            <dt className="flex items-center justify-between text-[0.72rem] text-body">
              Cure rate {data.cureReview && <Chip tone="amber">To review</Chip>}
            </dt>
            <dd className="text-lg font-medium text-ink tabular-nums">
              {fmtPct(m.cureRate)}
            </dd>
          </div>
          <div>
            <dt className="text-[0.72rem] text-body">Loans observed</dt>
            <dd className="text-lg font-medium text-ink tabular-nums">
              {m.loansObserved}
            </dd>
          </div>
          <div>
            <dt className="text-[0.72rem] text-body">Months of history</dt>
            <dd className="text-lg font-medium text-ink tabular-nums">
              {m.months}
            </dd>
          </div>
        </dl>
        <Label className="mt-4 mb-2">Stage flow</Label>
        <Sankey
          title={`Stage flow this month to next month, ${data.segment}`}
          left={right.slice(0, 3)}
          right={right}
          flows={flows}
          height={170}
        />
        <p className="mt-3 flex gap-2 border border-line-blue bg-wash p-3 font-ui text-xs text-body">
          <Info
            aria-hidden
            strokeWidth={1.5}
            className="size-4 shrink-0 text-blue"
          />
          These probabilities are reused unchanged in Results, so what you
          accept here is what computes.
        </p>
      </div>
    </div>
  );
}

function Percentages({ data }: { data: PdData }) {
  const m = data.matrix;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
      <p className="max-w-3xl font-ui text-sm text-body">
        <b className="font-medium text-ink">Steps 1-2.</b> Count each
        loan&apos;s stage this month against next month, weight by outstanding,
        and turn every row into percentages. The cure rate is the share of Stage
        3 exposure that returns to Stage 1 or 2.
      </p>
      <div className="overflow-x-auto border border-line">
        <table className="w-full min-w-[40rem] border-collapse font-ui text-sm">
          <thead>
            <tr>
              <th scope="col" className={TH}>
                From \ to
              </th>
              {m.cols.map((c) => (
                <th key={c} scope="col" className={cn(TH, "text-right")}>
                  {c}
                </th>
              ))}
              <th scope="col" className={cn(TH, "text-right")}>
                Loans
              </th>
              <th scope="col" className={cn(TH, "text-right")}>
                USD M
              </th>
            </tr>
          </thead>
          <tbody>
            {m.rows.map((r) => (
              <tr key={r.from}>
                <th scope="row" className={cn(TD, "text-left font-normal")}>
                  {r.from}
                </th>
                {r.cells.map(([p, , n], j) => (
                  <td
                    key={j}
                    className={cn(
                      TD,
                      "text-right font-mono text-xs tabular-nums",
                    )}
                  >
                    {p.toFixed(1)}% <span className="text-subtle">· {n}</span>
                  </td>
                ))}
                <td
                  className={cn(
                    TD,
                    "text-right font-mono text-xs tabular-nums",
                  )}
                >
                  {r.cells.reduce((s, c) => s + c[2], 0)}
                </td>
                <td
                  className={cn(
                    TD,
                    "text-right font-mono text-xs tabular-nums",
                  )}
                >
                  {r.cells.reduce((s, c) => s + c[1], 0).toFixed(1)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={cn(mono, "text-ink")}>
        Cure rate {fmtPct(m.cureRate)}{" "}
        {data.cureReview && (
          <Chip tone="amber" className="ml-2">
            To review
          </Chip>
        )}
      </p>
    </div>
  );
}

function Normalized({ data }: { data: PdData }) {
  const T = data.powers[0];
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <p className="max-w-3xl font-ui text-sm text-body">
        <b className="font-medium text-ink">Step 3.</b> Offbooks is spread back
        across each row, Stage 1 → 3 is folded into Stage 2, and Stage 3 is made
        absorbing, so every row sums to 100% across three stages.
      </p>
      <div className="max-w-xl">
        <Heatmap
          title={`Normalised transition matrix, ${data.segment}`}
          rows={STAGES}
          cols={STAGES}
          cells={T.map((r) => r.map((p) => ({ p })))}
          caption="Normalised · rows sum to 100% · Stage 3 absorbing"
        />
      </div>
    </div>
  );
}

function Powers({
  data,
  month,
  setMonth,
}: {
  data: PdData;
  month: number;
  setMonth: (m: number) => void;
}) {
  const M = data.powers[month - 1];
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
      <Label>4 · Powers</Label>
      <div className="flex items-center gap-3">
        <label
          htmlFor="pd-month"
          className="w-20 font-mono text-[0.72rem] tracking-[0.05em] text-ink uppercase tabular-nums"
        >
          Month {month}
        </label>
        <input
          id="pd-month"
          type="range"
          min={1}
          max={60}
          value={month}
          onChange={(e) => setMonth(+e.target.value)}
          aria-valuetext={`Month ${month}`}
          className="h-1.5 flex-1 cursor-pointer accent-blue"
        />
      </div>
      <table
        className="w-full border-collapse font-mono text-xs tabular-nums"
        aria-label={`Transition matrix to the power ${month}`}
      >
        <thead>
          <tr>
            <th className="sr-only" scope="col">
              From
            </th>
            {STAGES.map((s) => (
              <th
                key={s}
                scope="col"
                className="pb-1 text-[0.62rem] font-normal text-body uppercase"
              >
                {s}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {M.map((r, i) => (
            <tr key={i}>
              <th
                scope="row"
                className="pr-2 text-left text-[0.62rem] font-normal text-body uppercase"
              >
                {STAGES[i]}
              </th>
              {r.map((v, j) => (
                <td
                  key={j}
                  className={cn(
                    "border border-white px-2 py-1.5 text-center",
                    v > 0.55 ? "text-white" : "text-ink",
                  )}
                  style={{ background: shade(v * 0.9) }}
                >
                  {v.toFixed(3)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Final({
  data,
  month,
  setMonth,
}: {
  data: PdData;
  month: number;
  setMonth: (m: number) => void;
}) {
  const [filter, setFilter] = useState("all");
  const curves = data.cumulative
    .map((values, i) => ({ label: STAGES[i], color: COLORS[i], values }))
    .filter((_, i) => filter === "all" || filter === String(i + 1));
  const marg = [0, 1, 2].map((t) =>
    data.termRows
      .filter((r) => r.transition === STAGES[t] && r.month <= 24)
      .map((r) => r.marginal),
  );
  return (
    <>
      <div className="border border-line bg-fill/60 px-4 py-3 font-ui text-sm text-ink">
        <p>
          <b className="font-medium">Step 7. Marginal PD:</b> first month of
          each Transition = Stage 3, then{" "}
          <span className="font-mono">
            ( S3<sub>t</sub> − S3<sub>t−1</sub> ) / ( 1 − S3<sub>t−1</sub> )
          </span>{" "}
          (0 if the denominator is 0). This final dataset is exactly what the
          ECL engine joins on [Segment, Month, Transition].
        </p>
        <p className="mt-1.5 font-mono text-[0.78rem] tracking-[0.04em] uppercase">
          Credit loss = EAD × Marginal PD × LGD
        </p>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className={cn(box, "min-w-0 p-4")}>
          <div className="mb-3 flex flex-wrap items-start gap-3">
            <div className="flex-1">
              <Label
                as="h3"
                className="font-ui text-base font-medium tracking-normal normal-case"
              >
                Cumulative PD by starting stage
              </Label>
              <p className={cn(mono, "mt-1 pl-4")}>
                {data.segment} · months 1-60 · from {data.powers.length} monthly powers
              </p>
            </div>
            <Segmented
              size="sm"
              label="Curves"
              value={filter}
              onChange={setFilter}
              items={[
                { value: "all", label: "All" },
                ...STAGES.map((s, i) => ({ value: String(i + 1), label: s })),
              ]}
            />
          </div>
          <CurveChart
            title={`Cumulative PD by starting stage, ${data.segment}`}
            curves={curves}
            initial={12}
            height={260}
          />
        </div>
        <div className={cn(box, "grid content-start gap-3 p-4")}>
          <Label>Marginal PD</Label>
          {marg.map((v, i) => {
            const peak = v.indexOf(Math.max(...v));
            return (
              <div key={i}>
                <p className="flex justify-between font-ui text-sm text-ink">
                  {STAGES[i]}
                  <span className={cn(mono, "text-ink tabular-nums")}>
                    Peak {fmtPct(v[peak], 2)} · M{peak + 1}
                  </span>
                </p>
                <MiniBars
                  label={`Marginal PD by month, ${STAGES[i]}`}
                  values={v}
                  color={COLORS[i]}
                  height={40}
                  format={(x) => fmtPct(x, 2)}
                />
              </div>
            );
          })}
          <div className="mt-1 border-t border-line pt-3">
            <Powers data={data} month={month} setMonth={setMonth} />
          </div>
        </div>
      </div>
      <TermTable data={data} month={month} />
    </>
  );
}

function TermTable({ data, month }: { data: PdData; month: number }) {
  const [stage, setStage] = useState("all");
  const [page, setPage] = useState(1);
  const rows = data.termRows.filter(
    (r) => stage === "all" || r.transition === `Stage ${stage}`,
  );
  const size = 20;
  const p = (v: number) => `${(v * 100).toFixed(4)}%`;
  const download = () =>
    downloadText(
      "pd-calcs.csv",
      csv([
        [
          "segment",
          "month",
          "transition",
          "stage_1",
          "stage_2",
          "stage_3",
          "marginal_pd",
          "cure_rate",
        ],
        ...rows.map((r) => [
          r.segment,
          r.month,
          r.transition,
          r.s1,
          r.s2,
          r.s3,
          r.marginal,
          r.cure,
        ]),
      ]),
    );
  return (
    <div className={box}>
      <div className="flex flex-wrap items-center gap-3 px-4 py-3">
        <Button variant="primary" size="sm" onClick={download}>
          <Download strokeWidth={1.5} className="size-3.5" />
          Download PD calcs.csv
        </Button>
        <Segmented
          size="sm"
          label="Transition"
          value={stage}
          onChange={(v) => (setStage(v), setPage(1))}
          items={[
            { value: "all", label: "All" },
            ...["1", "2", "3"].map((s) => ({ value: s, label: `Stage ${s}` })),
          ]}
        />
        <span className={cn(mono, "ml-auto tabular-nums")}>
          {rows.length} rows · {stage === "all" ? "3 transitions" : `Stage ${stage}`} × {data.powers.length} months
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[50rem] border-collapse font-mono text-[0.75rem] text-ink tabular-nums">
          <thead>
            <tr>
              {[
                "Segment",
                "Month",
                "Transition",
                "Stage 1",
                "Stage 2",
                "Stage 3",
                "Marginal PD",
                "Cure rate",
              ].map((h) => (
                <th
                  key={h}
                  scope="col"
                  className={cn(
                    TH,
                    "py-2",
                    h === "Marginal PD" && "bg-wash text-ink",
                  )}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.slice((page - 1) * size, page * size).map((r) => (
              <tr
                key={`${r.transition}-${r.month}`}
                className={cn("hover:bg-fill", r.month === month && "bg-wash")}
              >
                <td className={cn(TD, "py-1.5 font-ui")}>{r.segment}</td>
                <td className={cn(TD, "py-1.5")}>{r.month}</td>
                <td className={cn(TD, "py-1.5 font-ui")}>{r.transition}</td>
                <td className={cn(TD, "py-1.5")}>{p(r.s1)}</td>
                <td className={cn(TD, "py-1.5")}>{p(r.s2)}</td>
                <td className={cn(TD, "py-1.5")}>{p(r.s3)}</td>
                <td className={cn(TD, "bg-wash/70 py-1.5 font-semibold")}>
                  {p(r.marginal)}
                </td>
                <td className={cn(TD, "py-1.5")}>
                  {(r.cure * 100).toFixed(3)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination
        className="px-4 py-2.5"
        page={page}
        pageSize={size}
        total={rows.length}
        onChange={setPage}
      />
    </div>
  );
}
