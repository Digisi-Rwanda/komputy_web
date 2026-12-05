"use client";
import Link from "next/link";
import { notFound, usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, BarChart3, ChevronDown, ChevronRight, Download, FileText, MoreVertical, ScrollText, ShieldCheck, TriangleAlert, Upload, BookOpen, CircleCheck, FolderDown } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/app/atoms/Button";
import { MonoId } from "@/components/app/atoms/Numbers";
import { StatusChip, type Status } from "@/components/app/atoms/StatusChip";
import { Menu } from "@/components/app/molecules/Overlays";
import { toast } from "@/components/app/molecules/Toast";
import { EmptyState } from "@/components/app/molecules/Cards";
import { Skeleton } from "@/components/app/atoms/Misc";
import { ApiError } from "@/lib/api/client";
import { outputDownload, useBundle } from "@/lib/hooks/ecl-runs";
import { dateTime } from "@/lib/app/adapters/ecl";

export const fmt = (n: number, d = 2) => n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
export const pct = (v: number, d = 2) => `${fmt(v * 100, d)}%`;
export const M = (v: number) => `${fmt(v / 1e6, 2)}M`;
/** Toast an API error's message (falls back to a generic line). */
export const toastError = (e: unknown) => toast(e instanceof Error && e.message ? e.message : "Something went wrong. Try again.");
/** Download a run output workbook (LOAN_DETAIL, PD_CALCS, …) through its presigned link. */
export const downloadOutput = (runId: string, kind: string) => outputDownload(runId, kind).catch(toastError);
/** Shared hairlines: each child overlaps its neighbour's border by 1px. */
export const GRID = "grid [&>*]:-mr-px [&>*]:-mb-px";
export const TH = "h-10 px-3 text-left font-mono text-[0.66rem] font-normal tracking-[0.05em] text-body uppercase whitespace-nowrap";
export const TD = "px-3 py-2.5 whitespace-nowrap";
export const SQ = { 1: "bg-s1", 2: "bg-s2", 3: "bg-s3" } as const;
export const stageStatus = (s: 1 | 2 | 3) => `stage${s}` as Status;

/** Download a CSV built in the browser (current view exports). */
export function downloadCsv(name: string, head: string[], rows: (string | number)[][]) {
  const q = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const blob = new Blob([[head, ...rows].map((r) => r.map(q).join(",")).join("\n")], { type: "text/csv" });
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: name });
  a.click();
  URL.revokeObjectURL(a.href);
}

export function BackButton({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} aria-label={label} className="grid size-9 shrink-0 place-items-center border border-line-2 bg-white text-ink hover:border-ink focus-visible:outline-2 focus-visible:outline-blue">
      <ArrowLeft strokeWidth={1.5} className="size-4" />
    </Link>
  );
}

/** In-page crumbs (the shell shows the full path; this one is the short, clickable trail under the header). */
export function Crumbs({ items }: { items: [string, string?][] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 font-mono text-[0.72rem] tracking-[0.05em] uppercase">
      <ol className="flex min-w-0 flex-wrap items-center gap-1.5">
        {items.map(([label, href], i) => (
          <li key={i} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight aria-hidden className="size-3.5 text-subtle" />}
            {href ? <Link href={href} className="text-blue hover:underline focus-visible:outline-2 focus-visible:outline-blue">{label}</Link> : <span aria-current="page" className="truncate text-ink">{label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export type RunTab = "summary" | "results" | "exceptions" | "reconciliation" | "inputs" | "methodology" | "outputs" | "audit";
const TABS: { id: RunTab; label: string; icon: typeof FileText; href: (b: string) => string }[] = [
  { id: "summary", label: "Summary", icon: BarChart3, href: (b) => b },
  { id: "results", label: "Results", icon: FileText, href: (b) => `${b}/results` },
  { id: "exceptions", label: "Exceptions", icon: TriangleAlert, href: (b) => `${b}/exceptions` },
  { id: "reconciliation", label: "Reconciliation", icon: CircleCheck, href: (b) => `${b}/audit?tab=reconciliation` },
  { id: "inputs", label: "Inputs", icon: Upload, href: (b) => `${b}/audit?tab=inputs` },
  { id: "methodology", label: "Methodology", icon: BookOpen, href: (b) => `${b}/audit?tab=methodology` },
  { id: "outputs", label: "Outputs", icon: FolderDown, href: (b) => `${b}/audit?tab=outputs` },
  { id: "audit", label: "Audit", icon: ShieldCheck, href: (b) => `${b}/audit` },
];

/** P27 header: back, name, ref, status, meta line, actions, tab links. `run.id` is the server id (URLs); `run.ref` is shown. */
export function RunHeader({ run, meta, active, exceptions, reconciliation, status, tabs = true }: { run: { id: string; ref: string; name: string }; meta: string; active: RunTab; exceptions?: number; reconciliation?: { passed: number; total: number }; status: Status; tabs?: boolean }) {
  const base = `/ecl/runs/${run.id}`;
  const router = useRouter();
  const bundle = useBundle();
  const computed = status === "needs_review" || status === "returned" || status === "signed_off" || status === "archived" || status === "complete";
  const zip = () => {
    toast("Preparing the workbooks bundle…");
    bundle.mutate({ runId: run.id }, { onSuccess: (got) => toast(got ? "Bundle downloaded" : "Still building the bundle. It will appear in Reports."), onError: toastError });
  };
  const notComputed = computed ? undefined : "Available once the run is computed";
  return (
    <>
      <header className="flex flex-wrap items-start gap-x-4 gap-y-3">
        <BackButton href="/ecl/runs" label="Back to runs" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <h1 className="min-w-0 font-display text-[clamp(1.6rem,3vw,1.9rem)] leading-tight tracking-[-0.03em] break-words text-ink">{run.name}</h1>
            <MonoId className="text-[0.95rem]">{run.ref}</MonoId>
            <StatusChip status={status} />
          </div>
          <p className="mt-1 font-mono text-[0.66rem] tracking-[0.05em] text-body uppercase">{meta}</p>
        </div>
        <div className="flex items-center gap-2">
          <Menu
            trigger={<Button className="max-sm:hidden" loading={bundle.isPending}>Download <ChevronDown strokeWidth={1.5} className="size-3.5" /></Button>}
            items={[
              { label: "Results workbook · .xlsx", icon: Download, onSelect: () => downloadOutput(run.id, "LOAN_DETAIL"), disabled: !computed },
              { label: "PD / LGD / EAD workbooks · .zip", icon: Download, onSelect: zip, disabled: !computed || bundle.isPending },
              { label: "Board pack · .pdf (after sign-off)", icon: ScrollText, disabled: status !== "signed_off", onSelect: () => router.push(`/ecl/reports?run=${run.id}`) },
            ]}
          />
          <Button href={`/ecl/compare?a=${run.id}`} className="max-md:hidden" disabledReason={notComputed}>Compare with…</Button>
          <Menu
            trigger={<Button variant="icon" aria-label="More actions"><MoreVertical strokeWidth={1.5} className="size-4" /></Button>}
            items={[
              { label: "Download results", icon: Download, onSelect: () => downloadOutput(run.id, "LOAN_DETAIL"), disabled: !computed },
              { label: "Compare with…", onSelect: () => router.push(`/ecl/compare?a=${run.id}`), disabled: !computed },
              { label: "Back to runs", onSelect: () => router.push("/ecl/runs") },
            ]}
          />
        </div>
      </header>
      {tabs && <nav aria-label="Run sections" className="-mx-4 mt-4 overflow-x-auto border-b border-line px-4 lg:mx-0 lg:px-0">
        <ul className="flex min-w-max gap-1">
          {TABS.map((t) => {
            const on = t.id === active;
            return (
              <li key={t.id}>
                <Link href={t.href(base)} aria-current={on ? "page" : undefined}
                  className={cn("-mb-px flex h-11 items-center gap-2 border-b-2 px-3 font-ui text-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue", on ? "border-blue text-blue" : "border-transparent text-body hover:text-ink")}>
                  <t.icon aria-hidden strokeWidth={1.5} className="size-4 max-sm:hidden" />
                  {t.label}
                  {t.id === "exceptions" && exceptions != null && <span className="font-mono text-[0.7rem] text-s3-ink tabular-nums">{exceptions.toLocaleString("en-US")}</span>}
                  {t.id === "reconciliation" && reconciliation && reconciliation.total > 0 && <span className={cn("font-mono text-[0.7rem] tabular-nums", reconciliation.passed === reconciliation.total ? "text-s1-ink" : "text-bad")}>{reconciliation.passed}/{reconciliation.total}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>}
    </>
  );
}

/** P24-P26 header: "Results", run picker, status, computed line, density + export on the right. */
export function ResultsHeader({ runId, runRef, runName, status, computed, right, back }: { runId: string; runRef: string; runName: string; status: Status; computed: string; right?: React.ReactNode; back: string }) {
  return (
    <header className="flex flex-wrap items-start gap-x-4 gap-y-3">
      <BackButton href={back} label="Back" />
      <div className="min-w-0 flex-1">
        <h1 className="font-display text-[clamp(1.6rem,3vw,1.9rem)] leading-tight tracking-[-0.03em] text-ink">Results</h1>
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          <Link href={`/ecl/runs/${runId}`} className="inline-flex h-8 max-w-full min-w-0 items-center gap-2 border border-line-2 bg-white px-2.5 font-ui text-sm text-ink hover:border-ink focus-visible:outline-2 focus-visible:outline-blue">
            <span className="font-mono">{runRef}</span> · <span className="truncate">{runName}</span>
          </Link>
          <StatusChip status={status} />
        </div>
        <p className="mt-1.5 font-ui text-xs text-body">{computed}</p>
      </div>
      {right && <div className="flex flex-wrap items-center gap-2">{right}</div>}
    </header>
  );
}

/** Small labelled fact (loan strip, inputs grid). */
export function Fact({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("min-w-0 border border-line bg-white px-3 py-2.5", className)}>
      <dt className="font-mono text-[0.62rem] tracking-[0.05em] text-body uppercase">{label}</dt>
      <dd className="mt-1 truncate font-mono text-[0.85rem] text-ink tabular-nums">{children}</dd>
    </div>
  );
}

/** Loading skeleton shared by every run screen (same as the route's loading.tsx). */
export function RunSkeleton() {
  return (
    <div className="mx-auto max-w-[1400px]" aria-busy="true" aria-label="Loading run">
      <Skeleton className="h-9 w-72" />
      <Skeleton className="mt-2 h-4 w-96 max-w-full" />
      <Skeleton className="mt-5 h-11 w-full" />
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-32" />)}</div>
      <div className="mt-3 grid gap-3 xl:grid-cols-[1.4fr_1fr]"><Skeleton className="h-72" /><Skeleton className="h-72" /></div>
    </div>
  );
}

/** Loading / 404 / 403 / error for a run screen's queries. Returns null when every query has data. */
export function gate(qs: { isPending: boolean; error: unknown; refetch: () => unknown }[], what = "run") {
  const err = qs.find((q) => q.error)?.error;
  if (err instanceof ApiError && err.isNotFound) notFound();
  if (err) {
    const forbidden = err instanceof ApiError && err.isForbidden;
    return (
      <EmptyState icon={TriangleAlert} title={forbidden ? `You don't have access to this ${what}` : `This ${what} didn't load`} className="mx-auto mt-10 max-w-lg border border-line bg-white"
        actions={<>{!forbidden && <Button variant="primary" onClick={() => qs.forEach((q) => q.error && q.refetch())}>Try again</Button>}<Button href="/ecl/runs">Back to runs</Button></>}>
        {err instanceof Error ? err.message : "Try again in a moment."}
      </EmptyState>
    );
  }
  if (qs.some((q) => q.isPending)) return <RunSkeleton />;
  return null;
}

/** "Computed 2 Oct 2026 · engine v1.3.0 · reporting date 30 Sep 2026 · all amounts in USD". */
export const computedLine = (r: { updatedAt: string; engine: string; reportingDate: string; currency: string }) =>
  `Updated ${dateTime(r.updatedAt)} · engine ${r.engine} · reporting date ${r.reportingDate} · all amounts in ${r.currency}`;

/** Filters that live in the URL (shareable): read with `sp.get`, write with `set({ key: value | null })` (replace, no scroll). */
export function useUrlParams() {
  const sp = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const set = (patch: Record<string, string | null | undefined>) => {
    const n = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) if (v) n.set(k, v); else n.delete(k);
    const q = n.toString();
    router.replace(`${path}${q ? `?${q}` : ""}`, { scroll: false });
  };
  return [sp, set] as const;
}

/** A search box bound to a URL param, written 300 ms after typing stops. */
export function useUrlSearch(key = "q") {
  const [sp, set] = useUrlParams();
  const url = sp.get(key) ?? "";
  const [q, setQ] = useState(url);
  useEffect(() => {
    if (q === url) return;
    const t = setTimeout(() => set({ [key]: q.trim() || null }), 300);
    return () => clearTimeout(t);
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps
  return [q, setQ, url] as const;
}
