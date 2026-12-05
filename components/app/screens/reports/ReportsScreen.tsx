"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Box, Download, FileText, FolderArchive, LineChart, RotateCw, Search, Table2, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/app/atoms/Button";
import { Select } from "@/components/app/atoms/Field";
import { Avatar, Skeleton } from "@/components/app/atoms/Misc";
import { Spinner } from "@/components/app/atoms/Spinner";
import { Floating } from "@/components/app/atoms/Frame";
import { Banner, EmptyState } from "@/components/app/molecules/Cards";
import { toast } from "@/components/app/molecules/Toast";
import { fileDownload, useBundle, useComputedRuns, useExports, useGenerateReport, useReportKinds } from "@/lib/hooks/ecl-module";
import type { ExportRow } from "@/lib/app/adapters/module";
import { Cell, EclHeader } from "@/components/app/screens/ecl/parts";
import { TD, TH } from "@/components/app/screens/compare/CompareScreen";
import { SampleBanner } from "@/components/app/screens/get-started/SampleBanner";

const ICON: Record<string, typeof FileText> = { stage: Table2, rollforward: LineChart, coverage: Table2, exceptions: Table2, recon: FileText, board: FileText };
const STATUS_CLS: Record<ExportRow["status"], string> = { pending: "text-blue border-line-blue bg-wash", ready: "text-s1-ink border-s1/30 bg-s1-wash", failed: "text-bad border-s3/30 bg-s3-wash" };
type Job = { label: string; run: string };

export function ReportsScreen({ initialRun }: { initialRun?: string }) {
  const runsQ = useComputedRuns();
  const kindsQ = useReportKinds();
  const exportsQ = useExports();
  const gen = useGenerateReport();
  const bundle = useBundle();
  const runs = useMemo(() => runsQ.data ?? [], [runsQ.data]);
  const kinds = kindsQ.data ?? [];
  const [pick, setPick] = useState<string>();
  const run = pick ?? (runs.find((r) => r.id === initialRun || r.ref === initialRun?.toUpperCase()) ?? runs.find((r) => r.status === "signed_off") ?? runs[0])?.id ?? "";
  const [kindPick, setKind] = useState<string>();
  const kind = kindPick ?? kinds[0]?.id ?? "";
  const [formatPick, setFormat] = useState<"xlsx" | "csv">();
  const [cmpPick, setCmp] = useState<string>();
  const [job, setJob] = useState<Job | null>(null);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const k = kinds.find((x) => x.id === kind);
  const format = k && formatPick && k.formats.includes(formatPick) ? formatPick : k?.format ?? "xlsx";
  const r = runs.find((x) => x.id === run);
  const others = runs.filter((x) => x.id !== run);
  const cmp = cmpPick && others.some((x) => x.id === cmpPick) ? cmpPick : others[0]?.id;

  // One job at a time: the mutation downloads the file itself when it's ready.
  const track = (label: string, runRef: string, start: (cb: { onSuccess: (ok: boolean) => void; onError: (e: Error) => void }) => void) => {
    setJob({ label, run: runRef });
    start({
      onSuccess: (ok) => { setJob(null); toast(ok ? `${label} downloaded` : `${label} is still preparing. It will appear in Recent exports.`); },
      // the server records the failed export; it shows in Recent exports with its error and Retry
      onError: (e) => { setJob(null); toast(e.message); },
    });
  };
  const generate = (kk = k, rr: { id: string; ref: string } | undefined = r, fmt = format, cr = k?.twoRuns ? cmp : undefined) => {
    if (!kk || !rr) return;
    track(kk.name, rr.ref, (cb) => gen.mutate({ runId: rr.id, kind: kk.id, format: fmt, compareRunId: cr }, cb));
  };
  const makeBundle = (rr: { id: string; ref: string } | undefined = r, bk: "workbooks" | "inputs" = "workbooks") => {
    if (!rr) return;
    track(bk === "inputs" ? "Input bundle" : "Workbook bundle", rr.ref, (cb) => bundle.mutate({ runId: rr.id, kind: bk }, cb));
  };
  /** Regenerate a server-recorded failed export: same kind and run. */
  const retry = (x: ExportRow) => {
    if (!x.run || !x.reportKind) return;
    if (x.reportKind.startsWith("bundle_")) return makeBundle(x.run, x.reportKind === "bundle_inputs" ? "inputs" : "workbooks");
    const kk = kinds.find((y) => y.id === x.reportKind);
    // shortcut: the export row doesn't carry the comparison run, so two-run kinds retry against the latest other computed run; add compareRunId to the row if that matters.
    const cr = kk?.twoRuns ? runs.find((y) => y.id !== x.run!.id)?.id : undefined;
    if (kk) generate(kk, x.run, kk.format, cr);
  };

  const rows = useMemo(() => exportsQ.data ?? [], [exportsQ.data]);
  const kindName = (x: ExportRow) => kinds.find((y) => y.id === x.reportKind)?.name ?? (x.reportKind === "bundle_inputs" ? "Input bundle" : x.reportKind === "bundle_workbooks" ? "Workbook bundle" : x.kind);
  const shown = useMemo(() => rows.filter((x) => (filter === "all" || x.kind === filter) && `${x.file} ${x.run?.ref ?? ""}`.toLowerCase().includes(q.trim().toLowerCase())), [rows, q, filter]);
  const busy = job ? "One export at a time; wait for the current one" : undefined;

  return (
    <div className="mx-auto max-w-[1400px]">
      <SampleBanner run={r} />
      <EclHeader title="Reports" sub="Reports and workbooks, generated from computed runs." actions={<Button href="/ecl/compare">Compare runs</Button>} />

      {(runsQ.isError || kindsQ.isError) && (
        <Banner tone="danger" className="mt-5" action={<Button size="sm" onClick={() => (runsQ.refetch(), kindsQ.refetch())}>Try again</Button>}>Couldn’t load runs or report kinds. {(runsQ.error ?? kindsQ.error)?.message}</Banner>
      )}

      <div className="mt-6 grid grid-cols-1 xl:grid-cols-[minmax(0,520px)_1fr] [&>*]:-mr-px [&>*]:-mb-px">
        <Cell title="Generate a report">
          {runsQ.isPending || kindsQ.isPending ? (
            <div className="grid gap-3" aria-busy="true"><Skeleton className="h-9" /><Skeleton className="h-40" /><Skeleton className="h-9" /></div>
          ) : (
            <form onSubmit={(e) => (e.preventDefault(), generate())} className="grid gap-5">
              <label className="grid gap-1.5">
                <span className="font-mono text-[0.68rem] tracking-[0.05em] text-body uppercase">Run</span>
                <Select value={run} onChange={(e) => setPick(e.target.value)} disabled={!runs.length} aria-describedby="run-hint">
                  {!runs.length && <option value="">No computed runs yet</option>}
                  {runs.map((x) => <option key={x.id} value={x.id}>{x.ref} · {x.name} · {x.status.replace(/_/g, " ")} · {x.reportingDate}</option>)}
                </Select>
                <span id="run-hint" className="font-ui text-xs text-subtle">
                  {!runs.length ? <>Compute a run first. <Link href="/ecl/runs" className="text-blue hover:underline">Go to runs</Link></>
                    : r?.status === "signed_off" ? "Signed off, so the numbers can’t change after you send them."
                    : "Not signed off yet: numbers may still change. Mark it as a draft when you share it."}
                </span>
              </label>

              <fieldset>
                <legend className="mb-2 font-mono text-[0.68rem] tracking-[0.05em] text-body uppercase">Report</legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {kinds.map((x) => {
                    const I = ICON[x.id] ?? FileText;
                    const on = x.id === kind;
                    return (
                      <label key={x.id} className={cn("relative flex cursor-pointer gap-3 border bg-white p-3.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-blue", on ? "border-blue bg-wash" : "border-line hover:border-ink/40")}>
                        <input type="radio" name="kind" value={x.id} checked={on} onChange={() => setKind(x.id)} className="sr-only" />
                        <I aria-hidden strokeWidth={1.5} className={cn("size-5 shrink-0", on ? "text-blue" : "text-body")} />
                        <span><span className="block font-ui text-sm font-medium text-ink">{x.name}</span><span className="block font-ui text-xs text-body">{x.description}</span><span className="mt-1 block font-mono text-[0.62rem] tracking-[0.05em] text-subtle uppercase">{x.twoRuns ? "Two runs" : "One run"} · {x.formats.join(" / ")} · {x.size}</span></span>
                        {on && <span aria-hidden className="absolute top-2 right-2 size-2 bg-blue" />}
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5">
                  <span className="font-mono text-[0.68rem] tracking-[0.05em] text-body uppercase">Format</span>
                  <Select value={format} onChange={(e) => setFormat(e.target.value as "xlsx" | "csv")} disabled={(k?.formats.length ?? 0) < 2}>
                    {(k?.formats ?? ["xlsx"]).map((f) => <option key={f} value={f}>{f === "xlsx" ? "Excel (.xlsx)" : "CSV (.csv)"}</option>)}
                  </Select>
                </label>
                {k?.twoRuns && (
                  <label className="grid gap-1.5">
                    <span className="font-mono text-[0.68rem] tracking-[0.05em] text-body uppercase">Compare with</span>
                    <Select value={cmp ?? ""} onChange={(e) => setCmp(e.target.value)} disabled={!others.length}>
                      {!others.length && <option value="">No other computed run</option>}
                      {others.map((x) => <option key={x.id} value={x.id}>{x.ref} · {x.name}</option>)}
                    </Select>
                  </label>
                )}
              </div>

              <div className="grid gap-2">
                <Button type="submit" variant="primary" className="w-full justify-center" loading={gen.isPending}
                  disabledReason={!r ? "Compute a run first" : k?.twoRuns && !cmp ? "Needs a second computed run" : busy}>
                  Generate {k?.name.toLowerCase() ?? "report"} <ArrowRight className="size-3.5" />
                </Button>
                <Button className="w-full justify-center" onClick={() => makeBundle()} loading={bundle.isPending} disabledReason={!r ? "Compute a run first" : busy}>
                  Download all output workbooks (.zip) <Box strokeWidth={1.5} className="size-3.5" />
                </Button>
                <p className="mt-1 text-center font-mono text-[0.66rem] tracking-[0.05em] text-body uppercase">Usually under a minute · <Link href="/activity" className="text-blue hover:underline">Recorded in the audit trail</Link></p>
              </div>
            </form>
          )}
        </Cell>

        <Cell title="Recent exports" right={
          <div className="flex flex-wrap gap-2">
            <label className="relative flex items-center">
              <Search aria-hidden strokeWidth={1.5} className="pointer-events-none absolute left-2.5 size-3.5 text-body" />
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search exports…" aria-label="Search exports" className="h-8 w-44 border border-line-2 bg-white pr-2 pl-8 font-ui text-xs outline-none focus:border-blue" />
            </label>
            <Select aria-label="Kind" value={filter} onChange={(e) => setFilter(e.target.value)} className="[&_select]:h-8 [&_select]:text-xs">
              <option value="all">Kind: all</option><option value="Report">Reports</option><option value="Bundle">Bundles</option>
            </Select>
          </div>
        }>
          {exportsQ.isPending ? (
            <div className="grid gap-2" aria-busy="true">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-10" />)}</div>
          ) : exportsQ.isError ? (
            <Banner tone="danger" action={<Button size="sm" onClick={() => exportsQ.refetch()}>Try again</Button>}>Couldn’t load exports. {exportsQ.error.message}</Banner>
          ) : !rows.length ? (
            <EmptyState icon={FolderArchive} title="No exports yet">Reports you generate appear here.</EmptyState>
          ) : (
            <>
              <div className="-mx-5 overflow-x-auto">
                <table className="w-full min-w-[820px] font-mono text-[0.72rem] text-ink tabular-nums">
                  <thead><tr>{["File", "Kind", "Run", "Requested by", "Status", "Size", "Created", ""].map((h, i) => <th key={i} scope="col" className={TH}>{h || <span className="sr-only">Action</span>}</th>)}</tr></thead>
                  <tbody>
                    {shown.map((x) => (
                      <tr key={x.id} className={cn("align-top", x.status === "pending" && "bg-wash")}>
                        <td className={cn(TD, "h-auto max-w-80 py-2.5 whitespace-normal")}>
                          <span className="flex gap-2"><FileText aria-hidden strokeWidth={1.5} className="size-4 shrink-0 text-body" /><span className="break-all">{x.file}</span></span>
                          {x.error && <span className="mt-1 block pl-6 font-ui text-xs text-bad">{x.error}</span>}
                        </td>
                        <td className={cn(TD, "h-auto py-2.5 font-ui")}>{kindName(x)}</td>
                        <td className={cn(TD, "h-auto py-2.5")}>{x.run ? <Link href={`/ecl/runs/${x.run.id}`} className="text-blue hover:underline">{x.run.ref}</Link> : "-"}</td>
                        <td className={cn(TD, "h-auto py-2.5 font-ui")}><span className="flex items-center gap-2"><Avatar name={x.by} size={24} tone="grey" /><span className="max-w-40 truncate">{x.by}</span></span></td>
                        <td className={cn(TD, "h-auto py-2.5")}>
                          <span className={cn("inline-flex h-6 items-center gap-1.5 border px-2 text-[0.66rem] tracking-[0.05em] uppercase", STATUS_CLS[x.status])}>
                            {x.status === "pending" && <Spinner className="size-2.5" label="Preparing" />}{x.status === "pending" ? "preparing" : x.status}
                          </span>
                        </td>
                        <td className={cn(TD, "h-auto py-2.5")}>{x.size}</td>
                        <td className={cn(TD, "h-auto py-2.5")}>{x.created}</td>
                        <td className={cn(TD, "h-auto py-2 text-right")}>
                          {x.status === "ready" && x.fileId && <Button size="sm" variant="ghost" onClick={() => fileDownload(x.fileId!).catch((e: Error) => toast(e.message))} aria-label={`Download ${x.file}`}>Download <Download className="size-3" /></Button>}
                          {x.status === "pending" && <Button size="sm" variant="ghost" disabledReason="Still generating">Download</Button>}
                          {x.status === "failed" && <Button size="sm" onClick={() => retry(x)} disabledReason={busy ?? (!x.run || !x.reportKind ? "Made before retries were tracked; generate it again above" : undefined)} aria-label={`Retry ${x.file}`}>Retry <RotateCw className="size-3" /></Button>}
                        </td>
                      </tr>
                    ))}
                    {!shown.length && <tr><td colSpan={8} className="py-8 text-center font-ui text-sm text-body">No exports match. <button type="button" onClick={() => (setQ(""), setFilter("all"))} className="text-blue hover:underline">Clear filters</button></td></tr>}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-[0.68rem] tracking-[0.05em] text-body uppercase">{shown.length} of {rows.length} loaded{exportsQ.hasNextPage && " · more on the server"}</p>
                {exportsQ.hasNextPage && <Button size="sm" onClick={() => exportsQ.fetchNextPage()} loading={exportsQ.isFetchingNextPage}>Show more</Button>}
              </div>
            </>
          )}
        </Cell>
      </div>

      {job && <GenerationToast job={job} onClose={() => setJob(null)} />}
    </div>
  );
}

function GenerationToast({ job, onClose }: { job: Job; onClose: () => void }) {
  return (
    <div className="fixed right-6 bottom-6 z-40 w-[min(360px,calc(100vw-3rem))]" role="status" aria-live="polite">
      <Floating className="p-4">
        <div className="flex items-start gap-3">
          <Spinner className="mt-0.5 size-4" label="Preparing" />
          <div className="min-w-0 flex-1 font-ui">
            <p className="text-sm font-medium text-ink">Preparing {job.label}…</p>
            <p className="text-xs text-body">{job.run} · it downloads when ready and stays in Recent exports.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Hide progress" className="grid size-6 place-items-center text-body hover:text-ink focus-visible:outline-2 focus-visible:outline-blue"><X className="size-4" /></button>
        </div>
      </Floating>
    </div>
  );
}
