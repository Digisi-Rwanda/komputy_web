"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, ArrowUpRight, SearchX } from "lucide-react";
import { cn } from "@/lib/cn";
import { Label } from "@/components/app/atoms/Misc";
import { SearchInput } from "@/components/app/atoms/Field";
import { EngineTag } from "@/components/app/atoms/Numbers";
import { Pagination, Segmented } from "@/components/app/molecules/Controls";
import { EmptyState } from "@/components/app/molecules/Cards";
import { EquationTiles } from "@/components/app/charts";
import type { LgdLoanV } from "@/lib/app/adapters/wizard";
import { TD, TH } from "./parts";

type Walk = { loans: LgdLoanV[]; split: [number, number, number]; customers: number; total: number };
type Loan = LgdLoanV;
type Filter = "all" | "full" | "partial" | "none";
const PAGE = 12;
const mono = "font-mono text-[0.68rem] tracking-[0.05em] text-body uppercase";
const num = "text-right font-mono text-[0.78rem] tabular-nums";
export const money = (v: number, d = 2) => v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
const pct = (v: number) => `${(v * 100).toFixed(1)}%`;

/** P19 · Loans & Step 1: the loan register plus a five-step walk through one loan's discounted collateral (?loan=). `extra` = a loan outside the preview, fetched by id. */
export function LgdLoans({ walk, extra }: { walk: Walk; extra?: Loan | null }) {
  const sp = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(1);
  // server detail (extra) wins over a list row: rows carry no collateral breakdown
  const selected = (extra && (extra.id === sp.get("loan") || !sp.get("loan")) ? extra : null) ?? walk.loans.find((l) => l.id === sp.get("loan")) ?? walk.loans[0];
  const pick = (id: string) => {
    const p = new URLSearchParams(sp.toString());
    p.set("loan", id);
    router.replace(`${path}?${p}`, { scroll: false });
  };
  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return walk.loans.filter((l) => (filter === "all" || l.cover === filter) && (!s || l.id.toLowerCase().includes(s) || l.customer.toLowerCase().includes(s)));
  }, [walk.loans, q, filter]);
  const shown = rows.slice((page - 1) * PAGE, page * PAGE);
  const [full, partial, none] = walk.split;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <div className="border border-line">
        <div className="flex flex-wrap items-center gap-3 px-4 py-3">
          <div className="mr-auto">
            <Label as="h3" className="flex items-center gap-2">
              <span aria-hidden className="size-2 bg-blue" /> Loans & Step 1
            </Label>
            <p className="mt-0.5 font-ui text-sm text-body">Select a loan to walk through its discounted collateral.</p>
          </div>
          <SearchInput kbd="" placeholder="Search Loan ID or customer…" value={q} onChange={(e) => (setQ(e.target.value), setPage(1))} className="w-full sm:w-60" />
          <Segmented
            size="sm"
            label="Coverage"
            value={filter}
            onChange={(v) => (setFilter(v), setPage(1))}
            className="max-w-full overflow-x-auto"
            items={[
              { value: "all", label: "All", count: walk.loans.length },
              { value: "full", label: "Fully covered", count: full },
              { value: "partial", label: "Partial", count: partial },
              { value: "none", label: "Unsecured", count: none },
            ]}
          />
          <span className={cn(mono, "text-ink tabular-nums")}>
            {walk.total.toLocaleString("en-US")} loans · {walk.customers.toLocaleString("en-US")} customers
            {walk.total > walk.loans.length && ` · first ${walk.loans.length.toLocaleString("en-US")} shown`}
          </span>
        </div>
        {rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[52rem] border-collapse font-ui text-sm text-ink">
              <caption className="sr-only">Loans with discounted collateral; choose a loan to see its steps</caption>
              <thead>
                <tr>
                  {["Loan ID", "Customer", "Segment", "Outstanding", "Proportion", "Discounted collateral", "Coverage", ""].map((h, i) => (
                    <th key={i} scope="col" className={cn(TH, i > 2 && i < 7 && "text-right")}>
                      {h || <span className="sr-only">Coverage bar</span>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {shown.map((l) => {
                  const on = l.id === selected.id;
                  return (
                    <tr key={l.id} aria-selected={on} className={cn("hover:bg-fill", on && "bg-wash shadow-[inset_3px_0_0_var(--color-blue)]")}>
                      <td className={TD}>
                        <button type="button" onClick={() => pick(l.id)} aria-pressed={on} className="font-mono text-[0.78rem] text-blue hover:underline focus-visible:outline-2 focus-visible:outline-blue">
                          {l.id}
                        </button>
                      </td>
                      <td className={cn(TD, "font-mono text-[0.78rem] whitespace-nowrap")}>{l.customer}</td>
                      <td className={cn(TD, "max-w-40 truncate")}>{l.segment || "-"}</td>
                      <td className={cn(TD, num)}>{money(l.outstanding)}</td>
                      <td className={cn(TD, num)}>{pct(l.proportion)}</td>
                      <td className={cn(TD, num)}>{money(l.discounted)}</td>
                      <td className={cn(TD, num)}>{pct(l.coverage)}</td>
                      <td className={cn(TD, "w-28")}>
                        <span aria-hidden className="block h-1.5 w-24 bg-line">
                          <span className={cn("block h-full", l.coverage >= 0.999 ? "bg-s1" : "bg-blue")} style={{ width: `${l.coverage * 100}%` }} />
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={SearchX} title="No loans match" className="border-t border-line py-10">
            Nothing matches “{q}” in this filter. Clear the search or pick All.
          </EmptyState>
        )}
        <Pagination page={page} pageSize={PAGE} total={rows.length} onChange={setPage} className="border-t border-line px-4 py-2.5" />
      </div>
      {selected && <WalkThrough loan={selected} siblings={walk.loans.filter((x) => x.customer === selected.customer).length} />}
    </div>
  );
}

const STEPS = ["Customer exposure", "Loan proportion", "Allocated collateral", "Haircut & discount", "Discounted collateral"];

function WalkThrough({ loan: l, siblings }: { loan: Loan; siblings: number }) {
  const sp = useSearchParams();
  const [step, setStep] = useState("3");
  const secured = l.cover !== "none";
  const s = Number(step);
  const text = [
    `Customer ${l.customer}'s total exposure: the outstanding of every loan they hold. Collateral is held per customer, so it is shared across these loans.`,
    "The loan's share of the customer's exposure. Collateral is split in this proportion.",
    "The loan's share of the customer's collateral: loan proportion × customer collateral.",
    "The loan's share of the customer's collateral is reduced by the collateral type's haircut, then discounted back from the time it takes to realize, at the loan's effective interest rate.",
    "Discounted collateral, capped at the outstanding amount. Coverage = discounted ÷ outstanding; the uncovered part goes to LGD.",
  ][s];
  const tiles: [{ label: string; value: string; caption?: string }[], string[]] = [
    [[{ label: "Loans of " + l.customer, value: String(Math.max(1, siblings)) }, { label: "Customer exposure", value: money(l.customerExposure) }], ["→"]],
    [[{ label: "Outstanding", value: money(l.outstanding) }, { label: "Customer exposure", value: money(l.customerExposure) }, { label: "Loan proportion", value: pct(l.proportion) }], ["÷", "="]],
    [[{ label: "Loan proportion", value: pct(l.proportion), caption: "(step 2)" }, { label: "Customer collateral", value: money(l.customerCollateral, 0) }, { label: "Allocated", value: money(l.allocated) }], ["×", "="]],
    [[{ label: "Allocated collateral", value: money(l.allocated), caption: "(step 3)" }, { label: `1 − haircut ${(l.haircut * 100).toFixed(1)}%`, value: l.collateralType ?? "-" }, { label: `(1 + EIR ${(l.eir * 100).toFixed(1)}%)^${l.years.toFixed(2)} yrs`, value: (1 / l.discountFactor).toFixed(4) }, { label: "Discounted", value: money(l.discountedRaw) }], ["×", "÷", "="]],
    [[{ label: "Discounted", value: money(l.discountedRaw) }, { label: "Outstanding cap", value: money(l.outstanding) }, { label: "Discounted collateral", value: money(l.discounted) }], ["min", "="]],
  ][s] as never;
  const chain = [
    ["Customer exposure", money(l.customerExposure)],
    ["Loan share", `${pct(l.proportion)} · ${money(l.outstanding)}`],
    ["Allocated collateral", `${money(l.allocated)} of ${money(l.customerCollateral, 0)}`],
    ["After haircut", money(l.afterHaircut)],
    ["Discounted", money(l.discounted)],
  ];
  if (l.detailStored === false)
    return (
      <EmptyState icon={SearchX} title={`Step 1 for ${l.id}`} className="border border-line">
        Detail kept for runs computed after the update. Discounted collateral {money(l.discounted)} of {money(l.outstanding)} outstanding.
      </EmptyState>
    );
  return (
    <section aria-labelledby="walk-h" className="border border-line">
      <div className="flex flex-wrap items-center gap-3 px-4 py-3">
        <div className="mr-auto">
          <h3 id="walk-h" className="flex items-center gap-2 font-mono text-[0.78rem] tracking-[0.05em] text-ink uppercase">
            <span aria-hidden className="size-2 bg-blue" /> Discounted collateral · {l.id}
          </h3>
          <p className="mt-0.5 font-ui text-sm text-body">
            Customer {l.customer}{l.segment && ` · ${l.segment}`} · {l.collateralType ?? "No collateral"} · Spec Step 1
          </p>
        </div>
        <EngineTag />
        <Link href="/ecl/setup" className="inline-flex items-center gap-1 font-mono text-[0.7rem] tracking-[0.05em] text-blue uppercase hover:underline">
          How this is built <ArrowUpRight strokeWidth={1.5} className="size-3.5" />
        </Link>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 border-t border-line p-4 lg:grid-cols-[minmax(0,1fr)_15rem]">
        {secured ? (
          <div className="grid min-w-0 gap-4">
            <div className="overflow-x-auto">
              <Segmented label="Step" value={step} onChange={setStep} size="sm" className="flex w-full min-w-[40rem] [&>button]:flex-1" items={STEPS.map((t, i) => ({ value: String(i), label: `${i + 1} ${t}` }))} />
            </div>
            <p className="font-ui text-sm text-ink" aria-live="polite">
              <b className="font-medium">Step {s + 1}.</b> {text}
            </p>
            <div className="overflow-x-auto">
              <div className="min-w-[36rem]">
                <EquationTiles tiles={tiles[0]} operators={tiles[1]} />
              </div>
            </div>
            <p className={cn(mono, "text-ink")}>Discounted collateral = Σ loan proportion × collateral × (1 − haircut) × (1 + EIR)^−years</p>
            <ol className="grid grid-cols-[minmax(0,1fr)] gap-2 sm:grid-cols-5">
              {chain.map(([k, v], i) => (
                <li key={k} className={cn("relative border px-3 py-2", i === 4 ? "border-blue bg-blue text-white" : i === s ? "border-blue bg-wash" : "border-line")}>
                  <span className={cn("block font-mono text-[0.62rem] tracking-[0.05em] uppercase", i === 4 ? "text-white/80" : "text-body")}>
                    {i + 1} {k}
                  </span>
                  <span className="mt-1 block font-mono text-[0.75rem] tabular-nums">{v}</span>
                  {i < 4 && <ArrowRight aria-hidden strokeWidth={1.5} className="absolute top-1/2 -right-2 z-10 hidden size-3 -translate-y-1/2 bg-white text-body sm:block" />}
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <p className="border border-line bg-off-wash px-4 py-6 font-ui text-sm text-ink">
            <b className="font-medium">Unsecured.</b> {l.customer} has no collateral in the register, so discounted collateral is 0.00 and the whole outstanding {money(l.outstanding)} goes to LGD at 100%.
          </p>
        )}
        <aside className="border border-line-blue bg-wash p-4 font-ui text-sm text-ink">
          <Label as="h4" className="text-ink">Where this goes</Label>
          <ul className="mt-2 grid gap-2">
            <li>LGD = 1 − discounted collateral ÷ EAD, after cure.</li>
            <li>Used in ECL = EAD × marginal PD × LGD.</li>
            <li>Recorded in the Exception Report if the customer&apos;s collateral differs across rows (LG-14).</li>
          </ul>
        </aside>
      </div>
      <div className="flex flex-wrap items-center gap-3 border-t border-line px-4 py-3">
        <span className={cn(mono, "text-ink tabular-nums")}>
          Coverage {pct(l.coverage)} · LGD inputs: unsecured {money(l.outstanding - l.discounted)}
        </span>
        <span role="meter" aria-label="Coverage" aria-valuenow={Math.round(l.coverage * 100)} aria-valuemin={0} aria-valuemax={100} className="block h-1.5 min-w-32 flex-1 bg-line">
          <span className={cn("block h-full", l.coverage >= 0.999 ? "bg-s1" : "bg-blue")} style={{ width: `${l.coverage * 100}%` }} />
        </span>
        <Link href={`/ecl/runs/new/ead?step=loans&loan=${encodeURIComponent(l.id)}${sp.get("run") ? `&run=${sp.get("run")}` : ""}`} className="inline-flex items-center gap-1 font-mono text-[0.7rem] tracking-[0.05em] text-blue uppercase hover:underline">
          See its EAD rundown <ArrowRight strokeWidth={1.5} className="size-3.5" />
        </Link>
      </div>
    </section>
  );
}
