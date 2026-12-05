"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Download } from "lucide-react";
import { scaleBand, scaleLinear } from "d3-scale";
import { cn } from "@/lib/cn";
import { Button } from "@/components/app/atoms/Button";
import { Label } from "@/components/app/atoms/Misc";
import { Select } from "@/components/app/atoms/Field";
import { Segmented } from "@/components/app/molecules/Controls";
import { C, EquationTiles, SrTable, Tooltip, useChart, fmtCompact } from "@/components/app/charts";
import { pt } from "@/components/app/charts/core";
import type { EadLoanV, EadV, MonthV } from "@/lib/app/adapters/wizard";
import { EmptyState } from "@/components/app/molecules/Cards";
import { SearchX } from "lucide-react";
import { StageChip, TD, TH, csv, downloadText } from "./parts";
import { money } from "./LgdLoans";

type Month = MonthV;
const mono = "font-mono text-[0.68rem] tracking-[0.05em] text-body uppercase";
const num = "text-right font-mono text-[0.78rem] tabular-nums";
const p3 = (v: number) => `${(v * 100).toFixed(3)}%`;
const m2 = (m: number) => `M${String(m).padStart(2, "0")}`;
const STEPS = [
  ["3", "Schedule"], ["4", "Accrued interest"], ["5", "Repayment"], ["6", "EAD"],
  ["7", "Marginal PD join"], ["8", "LGD join"], ["9", "Credit loss"], ["10", "Discount"],
] as const;

/** P21 · Loans & Steps 3-10: one loan's forward rundown, the step maths for a chosen month, and its schedule. */
export function EadLoan({ ead, loanId, onLoan, extra, currency }: { ead: EadV; loanId: string | null; onLoan: (id: string) => void; extra?: { loan: EadLoanV; schedule: Month[] } | null; currency: string }) {
  const found = ead.loans.findIndex((l) => l.id === loanId);
  const i = Math.max(0, found);
  const l = found < 0 && extra ? extra.loan : ead.loans[i];
  const rows = (found < 0 && extra ? extra.schedule : ead.schedules[l?.id ?? ""]) ?? [];
  if (!l || !rows.length)
    return (
      <EmptyState icon={SearchX} title={l ? `No monthly rows for ${l.id}` : "No loans to walk through"} className="border border-line">
        {l ? "This loan is outside the validation preview (first 20,000 monthly rows). Its month-by-month walk appears here once the run is computed." : "The loan rundown is available after validation reads at least one loan."}
      </EmptyState>
    );
  return <Loan ead={ead} l={l} i={i} rows={rows} onLoan={onLoan} currency={currency} />;
}

function Loan({ ead, l, i, rows, onLoan, currency }: { ead: EadV; l: EadLoanV; i: number; rows: Month[]; onLoan: (id: string) => void; currency: string }) {
  const s3 = l.stage === 3;
  const [m, setM] = useState(s3 ? 0 : 1);
  const [step, setStep] = useState("9");
  const [view, setView] = useState<"ead" | "ecl" | "both">("both");
  const [all, setAll] = useState(false);
  const month = rows[Math.min(m, rows.length - 1)];
  const rm = l.eir / 12;
  const total = rows.reduce((s, r) => s + r.ecl, 0);
  const remaining = rows.length - 1;
  const go = (d: number) => onLoan(ead.loans[(i + d + ead.loans.length) % ead.loans.length].id);
  const cut = ead.capped.find((c) => c.loan.id === l.id);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Label as="h3" className="flex items-center gap-2 text-ink">
          <span aria-hidden className="size-2 bg-blue" /> Loan
        </Label>
        <Select aria-label="Loan" value={l.id} onChange={(e) => onLoan(e.target.value)} className="w-full sm:w-80">
          {!ead.loans.some((x) => x.id === l.id) && <option value={l.id}>{l.id} · {l.customer} · {l.segment}</option>}
          {ead.loans.map((x) => (
            <option key={x.id} value={x.id}>{x.id} · {x.customer} · {x.segment}</option>
          ))}
        </Select>
        <span className="flex">
          <Button variant="icon" aria-label="Previous loan" onClick={() => go(-1)} className="size-9"><ChevronLeft strokeWidth={1.5} className="size-4" /></Button>
          <Button variant="icon" aria-label="Next loan" onClick={() => go(1)} className="size-9 border-l-0"><ChevronRight strokeWidth={1.5} className="size-4" /></Button>
        </span>
        <span className={cn(mono, "ml-auto text-ink tabular-nums")} aria-live="polite">Loan {i + 1} of {ead.loans.length}</span>
      </div>

      <dl className="grid grid-cols-2 border border-line sm:grid-cols-3 xl:grid-cols-7">
        {([
          ["Customer", l.customer],
          ["Outstanding", money(l.outstanding)],
          ["EIR", `${(l.eir * 100).toFixed(2)}% (${(rm * 100).toFixed(3)}% monthly)`],
          ["Maturity", rows[rows.length - 1].date],
          [`${remaining} months remaining`, l.treatment || (s3 ? "Defaulted" : l.stage === 1 ? "12-month ECL" : "Lifetime ECL")],
          ["Stage", <StageChip key="s" s={String(l.stage)} />],
        ] as [string, React.ReactNode][]).map(([k, v]) => (
          <div key={k} className="border-r border-b border-line p-3 xl:border-b-0">
            <dt className={mono}>{k}</dt>
            <dd className="mt-1 font-mono text-[0.85rem] text-ink tabular-nums">{v}</dd>
          </div>
        ))}
        <div className="border-b border-blue bg-wash p-3 ring-1 ring-blue ring-inset xl:border-b-0">
          <dt className={cn(mono, "text-ink")}>Loan ECL</dt>
          <dd className="mt-1 font-mono text-[0.95rem] text-blue tabular-nums">{money(l.ecl)}</dd>
        </div>
      </dl>
      {cut && (
        <p className="border border-s2/30 bg-s2-wash px-4 py-2.5 font-ui text-sm text-ink">
          ECL before cap {money(cut.before)} is above outstanding, so it is capped at {money(l.outstanding)} ({money(cut.removed)} removed, written to the Exception Report).
        </p>
      )}

      <div className="border border-line">
        <div className="flex flex-wrap items-center gap-3 px-4 py-3">
          <div className="mr-auto">
            <Label as="h4" className="flex items-center gap-2 text-ink"><span aria-hidden className="size-2 bg-blue" /> Forward rundown</Label>
            <p className={cn(mono, "mt-0.5")}>{l.id} · months M00-{m2(remaining)} · {currency}</p>
          </div>
          <span className={cn(mono, "flex items-center gap-4")}>
            <span className="flex items-center gap-1.5"><span aria-hidden className="size-2 bg-blue" />EAD</span>
            <span className="flex items-center gap-1.5"><span aria-hidden className="size-2 bg-s3" />Discounted ECL</span>
          </span>
          <Segmented size="sm" label="Series" value={view} onChange={setView} items={[{ value: "ead", label: "EAD" }, { value: "ecl", label: "ECL" }, { value: "both", label: "Both" }]} />
        </div>
        <Rundown rows={rows} view={view} sel={m} onSel={setM} title={`Forward rundown for ${l.id}`} />
      </div>

      <div className="border border-line">
        <div className="overflow-x-auto p-3">
          <Segmented label="Step" size="sm" value={step} onChange={setStep} className="flex w-full min-w-[44rem] [&>button]:flex-1 [&>button]:whitespace-nowrap" items={STEPS.map(([v, t]) => ({ value: v, label: `${v} ${t}` }))} />
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 border-t border-line p-4">
          <StepBody step={step} r={month} rm={rm} stage={l.stage} />
        </div>
      </div>

      <div className="border border-line">
        <div className="flex flex-wrap items-center gap-3 px-4 py-2.5">
          <span className={mono}>Selected month {m2(month.m)} · click a row or a bar to change it</span>
          <Button
            size="sm"
            className="ml-auto"
            onClick={() =>
              downloadText(`${l.id}-steps.csv`, csv([["Month", "Date", "Opening", "Accrued interest", "Repayment", "EAD", "Marginal PD", "Cumulative PD", "LGD", "Discounted ECL"], ...rows.map((r) => [m2(r.m), r.date, r.opening.toFixed(2), r.accrued.toFixed(2), r.repayment.toFixed(2), r.ead.toFixed(2), r.mpd, r.cpd, r.lgd, r.ecl.toFixed(2)])]))
            }
          >
            <Download strokeWidth={1.5} className="size-3.5" /> Download loan steps.csv
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[60rem] border-collapse font-ui text-sm text-ink">
            <caption className="sr-only">Monthly schedule for {l.id}</caption>
            <thead>
              <tr>
                {["Month", "Date", "Opening balance", "Accrued interest", "Repayment", "EAD", "Marginal PD", "Cumulative PD", "LGD", "Discounted ECL"].map((h, k) => (
                  <th key={h} scope="col" className={cn(TH, k > 1 && "text-right")}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(all ? rows : rows.slice(0, 13)).map((r) => (
                <tr key={r.m} aria-selected={r.m === month.m} onClick={() => setM(r.m)} className={cn("cursor-pointer hover:bg-fill", r.m === month.m && "bg-wash shadow-[inset_3px_0_0_var(--color-blue)]")}>
                  <th scope="row" className={cn(TD, "text-left font-mono text-[0.78rem] font-normal")}>
                    <button type="button" onClick={() => setM(r.m)} className="focus-visible:outline-2 focus-visible:outline-blue">{m2(r.m)}</button>
                  </th>
                  <td className={cn(TD, "font-mono text-[0.78rem]")}>{r.date}</td>
                  <td className={cn(TD, num)}>{money(r.opening, 0)}</td>
                  <td className={cn(TD, num)}>{r.accrued ? money(r.accrued, 0) : "-"}</td>
                  <td className={cn(TD, num)}>{r.repayment ? money(r.repayment, 0) : "-"}</td>
                  <td className={cn(TD, num)}>{money(r.ead, 0)}</td>
                  <td className={cn(TD, num)}>{p3(r.mpd)}</td>
                  <td className={cn(TD, num)}>{p3(r.cpd)}</td>
                  <td className={cn(TD, num)}>{(r.lgd * 100).toFixed(1)}%</td>
                  <td className={cn(TD, num)}>{money(r.ecl)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" colSpan={9} className="px-3 py-3 text-left font-mono text-[0.72rem] font-medium tracking-[0.05em] uppercase">
                  Total · {remaining} months · {s3 ? "Stage 3 uses EAD × LGD" : l.stage === 1 ? "Stage 1 uses 12-month ECL" : "Stage 2 uses lifetime ECL"}
                </th>
                <td className="px-3 py-3 text-right font-mono text-[0.85rem] font-medium tabular-nums">{money(total)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        {rows.length > 13 && (
          <button type="button" onClick={() => setAll(!all)} aria-expanded={all} className="w-full border-t border-line px-4 py-2.5 text-left font-mono text-[0.7rem] tracking-[0.05em] text-blue uppercase hover:bg-fill focus-visible:outline-2 focus-visible:outline-blue">
            {all ? "Show first 12 months" : `Show all ${rows.length} rows`}
          </button>
        )}
      </div>
    </div>
  );
}

function StepBody({ step, r, rm, stage }: { step: string; r: Month; rm: number; stage: number }) {
  const t = (label: string, value: string, caption?: string) => ({ label, value, caption });
  const disc = Math.pow(1 + rm, r.m);
  const body: Record<string, [string, string, ReturnType<typeof t>[], string[]]> = {
    "3": ["One row per month from the reporting date to maturity.", "Month = M00 … maturity", [t("Month", `M${String(r.m).padStart(2, "0")}`), t("Date", r.date)], ["·"]],
    "4": ["Interest accrues on the opening balance at the monthly EIR.", "Accrued = opening × EIR ÷ 12", [t("Opening", money(r.opening)), t("Monthly EIR", `${(rm * 100).toFixed(3)}%`), t("Accrued", money(r.accrued))], ["×", "="]],
    "5": ["A level instalment that brings the balance to zero at maturity.", "Repayment = annuity(outstanding, EIR ÷ 12, months)", [t("Repayment", money(r.repayment))], []],
    "6": ["What is owed if the loan defaults this month: opening balance plus the month's interest.", "EAD = opening + accrued", [t("Opening", money(r.opening)), t("Accrued", money(r.accrued), "(step 4)"), t("EAD", money(r.ead))], ["+", "="]],
    "7": ["The chance of defaulting in exactly this month, from the PD term structure for the loan's stage and segment.", "Marginal PD = PD term structure[stage, segment, month]", [t("Stage", String(stage)), t("Marginal PD", p3(r.mpd)), t("Cumulative", p3(r.cpd))], ["→", "·"]],
    "8": ["The share lost if it defaults, from the loan's discounted collateral (LGD Step 1).", "LGD = 1 − discounted collateral ÷ outstanding", [t("LGD", `${(r.lgd * 100).toFixed(1)}%`, "(from LGD step 1)")], []],
    "9": ["Each month's credit loss is the exposure at default times the chance of defaulting in that month times the loss if it does.", "Credit loss = EAD × marginal PD × LGD", [t("EAD", money(r.ead), "(step 6)"), t("Marginal PD", p3(r.mpd), "(step 7)"), t("LGD", `${(r.lgd * 100).toFixed(1)}%`, "(step 8)"), t("Credit loss", money(r.loss))], ["×", "×", "="]],
    "10": ["The month's credit loss is discounted back to the reporting date at the loan's monthly EIR.", "Discounted ECL = credit loss ÷ (1 + EIR ÷ 12)^month", [t("Credit loss", money(r.loss), "(step 9)"), t(`(1 + ${(rm * 100).toFixed(3)}%)^${r.m}`, disc.toFixed(4)), t("Discounted ECL", money(r.ecl))], ["÷", "="]],
  };
  const [text, formula, tiles, ops] = body[step];
  return (
    <>
      <p className="font-ui text-sm text-ink" aria-live="polite">
        <b className="font-medium">Step {step}.</b> {text}
      </p>
      <p className={cn(mono, "text-ink")}>{formula}</p>
      <div className="overflow-x-auto">
        <div className={cn(tiles.length > 2 && "min-w-[36rem]", "max-w-4xl")}>
          <EquationTiles tiles={tiles} operators={ops} />
        </div>
      </div>
    </>
  );
}

/** EAD as a stepped area (left axis) and discounted ECL as bars (right axis). Hover/focus a month; click selects it. */
function Rundown({ rows, view, sel, onSel, title }: { rows: Month[]; view: "ead" | "ecl" | "both"; sel: number; onSel: (m: number) => void; title: string }) {
  const { ref, w } = useChart();
  const [hover, setHover] = useState<number | null>(null);
  const H = 220, L = 48, R = 48, B = 26, T = 12;
  const x = scaleBand<number>().domain(rows.map((r) => r.m)).range([L, Math.max(L + 1, w - R)]).paddingInner(0.45);
  const yE = scaleLinear().domain([0, Math.max(...rows.map((r) => r.ead)) * 1.05]).range([H - B, T]).nice();
  const yC = scaleLinear().domain([0, Math.max(1, ...rows.map((r) => r.ecl)) * 1.1]).range([H - B, T]).nice();
  // M needs x and y: start the step outline on the baseline, then rise to each month's EAD.
  const step = rows.map((r, k) => `${k ? "H" : "M"}${x(r.m)!}${k ? "" : ` ${H - B}`} V${yE(r.ead)} H${x(r.m)! + x.step()}`).join(" ");
  const tick = Math.max(1, Math.ceil(rows.length / Math.max(4, Math.floor(w / 60))));
  const a = hover ?? null;
  const r = a != null ? rows[a] : null;
  return (
    <div ref={ref} data-chart className="relative px-2 pb-2" style={{ height: H + 8 }}>
      {w > 0 && (
        <svg width={w} height={H} role="group" aria-label={title} className="block overflow-visible">
          {yE.ticks(4).map((t) => (
            <g key={t}>
              <line x1={L} x2={w - R} y1={yE(t)} y2={yE(t)} stroke={C.line} />
              {view !== "ecl" && <text x={L - 6} y={yE(t) + 3} textAnchor="end" className="fill-subtle font-mono text-[10px]">{fmtCompact(t)}</text>}
            </g>
          ))}
          {view !== "ead" && yC.ticks(4).map((t) => <text key={t} x={w - R + 6} y={yC(t) + 3} className="fill-subtle font-mono text-[10px]">{fmtCompact(t)}</text>)}
          {view !== "ecl" && (
            <>
              <path d={`${step} V${H - B} H${L} Z`} fill={C.bluePale} opacity={0.7} />
              <path data-line d={step} fill="none" stroke={C.blue} strokeWidth={1.5} />
            </>
          )}
          {view !== "ead" &&
            rows.map((d) => <rect key={d.m} data-bar x={x(d.m)!} width={x.bandwidth()} y={yC(d.ecl)} height={H - B - yC(d.ecl)} fill={C.s3} opacity={d.m === sel ? 1 : 0.75} />)}
          <line x1={x(sel)! + x.bandwidth() / 2} x2={x(sel)! + x.bandwidth() / 2} y1={T} y2={H - B} stroke={C.ink} strokeDasharray="3 3" />
          {rows.map((d, k) => (
            <g key={d.m}>
              {k % tick === 0 && <text x={x(d.m)! + x.bandwidth() / 2} y={H - 8} textAnchor="middle" className="fill-subtle font-mono text-[10px]">{m2(d.m)}</text>}
              <rect {...pt(k, setHover, `${m2(d.m)} ${d.date}: EAD ${money(d.ead, 0)}, marginal PD ${p3(d.mpd)}, discounted ECL ${money(d.ecl)}`)} x={x(d.m)! - (x.step() - x.bandwidth()) / 2} width={x.step()} y={T} height={H - B - T} fill="transparent" onClick={() => onSel(d.m)} onKeyUp={(e) => e.key === "Enter" && onSel(d.m)} />
            </g>
          ))}
        </svg>
      )}
      {r && (
        <Tooltip x={x(r.m)! + x.bandwidth() / 2} y={yE(r.ead)} w={w}>
          {m2(r.m)} · {r.date}
          <br />EAD {money(r.ead, 0)} · marginal PD {p3(r.mpd)} · ECL {money(r.ecl)}
        </Tooltip>
      )}
      <SrTable caption={title} head={["Month", "EAD", "Discounted ECL"]} rows={rows.map((d) => [m2(d.m), money(d.ead, 0), money(d.ecl)])} />
    </div>
  );
}
