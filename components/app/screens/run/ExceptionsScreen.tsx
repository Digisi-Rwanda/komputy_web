"use client";
import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Download, Link2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/app/atoms/Button";
import { SearchInput } from "@/components/app/atoms/Field";
import { Label } from "@/components/app/atoms/Misc";
import { Pagination } from "@/components/app/molecules/Controls";
import { Sheet } from "@/components/app/molecules/Overlays";
import { toast } from "@/components/app/molecules/Toast";
import { api } from "@/lib/api/client";
import { EXCEPTION_LABEL, toException, type ExCat, type ExceptionPageDto, type ExceptionV } from "@/lib/app/adapters/run";
import { useRun } from "@/lib/hooks/ecl-runs";
import { useExceptions } from "@/lib/hooks/ecl-results";
import { linkCls } from "@/components/app/screens/ecl/parts";
import { RunHeader, TD, TH, downloadCsv, fmt, gate, pct, toastError, useUrlParams, useUrlSearch } from "./parts";

type Cat = ExCat | "all";
const CAT_TONE: Record<ExCat, string> = { input_validation: "bg-wash text-blue border-line-blue", ecl_cap: "bg-s2-wash text-s2-ink border-s2/30", pd_match: "bg-off-wash text-ink border-line-2", reconciliation: "bg-s3-wash text-s3-ink border-s3/30" };
const BAR: Record<ExCat, string> = { input_validation: "bg-blue", ecl_cap: "bg-s2", pd_match: "bg-off", reconciliation: "bg-s3" };
const PAGE = 25;
const CATS = Object.keys(EXCEPTION_LABEL) as ExCat[];

const CatChip = ({ c }: { c: ExCat }) => (
  <span className={cn("inline-flex h-6 items-center border px-2 font-mono text-[0.64rem] tracking-[0.05em] whitespace-nowrap uppercase", CAT_TONE[c])}>{EXCEPTION_LABEL[c]}</span>
);

/** P29: every row the engine changed or excluded. Category (?cat=) and search (?q=) filter server side, keyset paged; ?ex= deep-links the sheet. */
export function ExceptionsScreen({ id }: { id: string }) {
  const run = useRun(id);
  const [sp, set] = useUrlParams();
  const [q, setQ, qUrl] = useUrlSearch();
  const catParam = sp.get("cat");
  const cat: Cat = catParam && catParam in EXCEPTION_LABEL ? (catParam as ExCat) : "all";
  const open = sp.get("ex");
  const [page, setPage] = useState(1);
  const filter = { category: cat === "all" ? undefined : EXCEPTION_LABEL[cat], q: qUrl || undefined };
  const exq = useExceptions(id, filter);
  const g = gate([run, exq]);
  if (g) return g;
  const r = run.data!;
  const { rows, total, counts } = exq.data!;
  const all = CATS.reduce((a, k) => a + counts[k], 0);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const p = Math.min(page, pages);
  const idx = rows.findIndex((x) => x.id === open);
  const ex = idx >= 0 ? rows[idx] : null;
  const show = (exId: string | null) => set({ ex: exId });
  const exportAll = async () => {
    try {
      const out: ExceptionV[] = [];
      let cursor: string | undefined;
      do {
        const s = new URLSearchParams({ limit: "1000", ...(filter.category && { category: filter.category }), ...(filter.q && { q: filter.q }), ...(cursor && { cursor }) });
        const pg = await api.get<ExceptionPageDto>(`/api/ecl/runs/${id}/exceptions?${s}`);
        out.push(...pg.rows.map(toException));
        cursor = pg.next ?? undefined;
      } while (cursor);
      downloadCsv(`${r.ref}-exceptions.csv`, ["ID", "Category", "Dataset", "Loan", "Customer", "Rule", "Value", "Issue", "Action", "Amount"], out.map((x) => [x.id, x.categoryLabel, x.dataset, x.loan ?? "", x.customer, x.field, x.value, x.issue, x.action, x.amount.toFixed(2)]));
    } catch (e) { toastError(e); }
  };

  return (
    <div className="mx-auto max-w-[1400px]">
      <RunHeader run={r} status={r.status} active="exceptions" exceptions={all} reconciliation={r.reconciliation}
        meta={`Engine ${r.engine} · reporting ${r.reportingDate} · ${r.currency} · ${(r.loans ?? 0).toLocaleString("en-US")} loans · by ${r.author.name}`} />

      <section aria-labelledby="ex-h" className="relative mt-4 border border-line bg-white p-5">
        <div className="flex flex-wrap items-center gap-3">
          <Label as="h2"><span id="ex-h">Exceptions · {all.toLocaleString("en-US")}</span></Label>
          <p className="font-ui text-sm text-body">Every row the engine changed or excluded, and why. Nothing here blocks the run.</p>
          <div className="ml-auto flex flex-wrap gap-2">
            <SearchInput className="w-full sm:w-64" placeholder="Search loan, customer or rule…" value={q} onChange={(e) => (setQ(e.target.value), setPage(1))} />
            <Button onClick={() => void exportAll()} disabledReason={total ? undefined : "Nothing to export"}>
              Export<span className="max-sm:hidden"> exception report</span> <Download strokeWidth={1.5} className="size-3.5" />
            </Button>
          </div>
        </div>

        {all > 0 && (
          <div className="mt-5 grid gap-5 lg:grid-cols-[1.6fr_1fr]">
            <div className="flex h-11 gap-px" role="img" aria-label={CATS.map((k) => `${EXCEPTION_LABEL[k]} ${counts[k]}`).join(", ")}>
              {CATS.filter((k) => counts[k]).map((k) => (
                <span key={k} className={cn("grid min-w-8 place-items-center font-mono text-sm text-white tabular-nums", BAR[k])} style={{ flexGrow: counts[k] }}>{counts[k].toLocaleString("en-US")}</span>
              ))}
            </div>
            <dl className="grid grid-cols-[auto_1fr_auto_auto] items-center gap-x-4 gap-y-1 font-ui text-sm text-ink tabular-nums">
              {CATS.map((k) => (
                <div key={k} className="contents">
                  <span aria-hidden className={cn("size-3", BAR[k])} />
                  <dt>{EXCEPTION_LABEL[k]}</dt>
                  <dd className="font-mono">{counts[k].toLocaleString("en-US")}</dd>
                  <dd className="font-mono text-body">{pct(counts[k] / all, 1)}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        <div role="radiogroup" aria-label="Category" className="mt-5 flex flex-wrap gap-2">
          {(["all", ...CATS] as Cat[]).map((k) => {
            const on = cat === k;
            const n = k === "all" ? all : counts[k];
            return (
              <button key={k} type="button" role="radio" aria-checked={on} onClick={() => (setPage(1), set({ cat: k === "all" ? null : k, ex: null }))}
                className={cn("inline-flex h-8 items-center gap-2 border px-3 font-mono text-[0.7rem] tracking-[0.05em] uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue", on ? "border-blue bg-blue text-white" : "border-line-2 bg-white text-ink hover:border-ink")}>
                {k === "all" ? "All" : EXCEPTION_LABEL[k]} <span className="tabular-nums opacity-70">{n.toLocaleString("en-US")}</span>
              </button>
            );
          })}
        </div>

        <div className="-mx-5 mt-4 overflow-x-auto">
          <table className="w-full min-w-[980px] font-ui text-[0.82rem] text-ink" aria-busy={exq.isFetching}>
            <caption className="sr-only">Exceptions, {total} rows. Select a row to see details.</caption>
            <thead>
              <tr className="border-y border-line bg-fill">
                {["Category", "Dataset", "Loan ID", "Customer", "Rule", "Value", "Issue", "Action taken"].map((h, k) => <th key={h} scope="col" className={cn(TH, k === 0 && "pl-5", k === 7 && "pr-5")}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.slice((p - 1) * PAGE, p * PAGE).map((x) => (
                <tr key={x.id} className={cn("relative border-b border-line align-top", open === x.id ? "bg-wash" : "hover:bg-fill")}>
                  <td className={cn(TD, "relative pl-5", open === x.id && "before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-blue")}>
                    <button type="button" onClick={() => show(x.id)} className="text-left after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-blue" aria-label={`Open exception ${x.id}`}><CatChip c={x.category} /></button>
                  </td>
                  <td className={cn(TD, "font-mono")}>{x.dataset}</td>
                  <td className={cn(TD, "max-w-44 truncate font-mono")} title={x.loan ?? undefined}>{x.loan ?? "-"}</td>
                  <td className={cn(TD, "max-w-36 truncate font-mono")} title={x.customer}>{x.customer}</td>
                  <td className={cn(TD, "max-w-40 truncate")} title={x.field}>{x.field}</td>
                  <td className={cn(TD, "max-w-40 truncate font-mono tabular-nums")} title={x.value}>{x.value}</td>
                  <td className={cn(TD, "max-w-64 whitespace-normal text-body")}>{x.issue}</td>
                  <td className={cn(TD, "max-w-56 pr-5 font-medium whitespace-normal")}>{x.action}</td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={8} className="px-5 py-10 text-center text-body">{qUrl ? "Nothing matches. Clear the search to see all exceptions." : cat === "all" ? "No exceptions in this run." : `No ${EXCEPTION_LABEL[cat].toLowerCase()} exceptions in this run.`}</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          {rows.length > PAGE && <Pagination page={p} pageSize={PAGE} total={rows.length} onChange={setPage} />}
          {exq.hasNextPage && (
            <Button size="sm" className="ml-auto" loading={exq.isFetchingNextPage} onClick={() => void exq.fetchNextPage()}>
              Load more · {rows.length.toLocaleString("en-US")} of {total.toLocaleString("en-US")}
            </Button>
          )}
        </div>
      </section>

      <Sheet open={!!ex} onOpenChange={(o) => !o && show(null)} width={440}
        title={ex ? <span className="flex items-center gap-3">Exception · {ex.id}<span className="ml-auto flex items-center gap-1 font-mono text-[0.7rem] text-body">
          <button type="button" aria-label="Previous exception" disabled={idx <= 0} onClick={() => show(rows[idx - 1].id)} className="grid size-7 place-items-center border border-line-2 disabled:text-line-2"><ChevronLeft className="size-3.5" /></button>
          {idx + 1} of {rows.length}
          <button type="button" aria-label="Next exception" disabled={idx < 0 || idx >= rows.length - 1} onClick={() => show(rows[idx + 1].id)} className="grid size-7 place-items-center border border-line-2 disabled:text-line-2"><ChevronRight className="size-3.5" /></button>
        </span></span> : "Exception"}>
        {ex && (
          <div className="grid gap-5 overflow-y-auto p-5 font-ui text-sm text-ink">
            <section><Label as="h3">Issue</Label><div className="mt-2"><CatChip c={ex.category} /></div><p className="mt-2 font-medium break-words">{ex.field}</p><p className="mt-1 break-words text-body">{ex.issue}</p></section>
            <section><Label as="h3">Input</Label>
              <dl className="mt-2 grid grid-cols-[6rem_1fr] gap-y-1 font-mono text-[0.78rem]">
                <dt className="text-body uppercase">Dataset</dt><dd>{ex.dataset}</dd>
                <dt className="text-body uppercase">Customer</dt><dd className="break-all">{ex.customer}</dd>
                <dt className="text-body uppercase">Value</dt><dd className="break-all">{ex.value || "-"}</dd>
                {ex.amount !== 0 && <><dt className="text-body uppercase">Amount</dt><dd className="tabular-nums">{fmt(ex.amount)} {r.currency}</dd></>}
              </dl>
            </section>
            {ex.loan && <section><Label as="h3">Loan</Label><Link href={`/ecl/runs/${id}/results/loans/${encodeURIComponent(ex.loan)}`} className={cn(linkCls, "mt-2 break-all")}>{ex.loan} <ChevronRight className="size-3.5" /></Link></section>}
            <section><Label as="h3">Action taken</Label><p className="mt-2 font-medium">{ex.action || "-"}</p></section>
            <div className="flex flex-wrap gap-2 border-t border-line pt-4">
              <Button href={`/ecl/runs/${id}/audit?tab=inputs`}>View in inputs</Button>
              <Button onClick={() => navigator.clipboard?.writeText(location.href).then(() => toast("Link copied"))}>Copy link <Link2 strokeWidth={1.5} className="size-3.5" /></Button>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}
