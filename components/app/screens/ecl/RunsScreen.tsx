"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  type ColumnDef, type SortingState, type ColumnVisibilityState, type RowSelectionState,
  columnVisibilityFeature, createSortedRowModel, flexRender, rowSelectionFeature, rowSortingFeature, sortFn_alphanumeric, sortFn_basic, tableFeatures, useTable,
} from "@tanstack/react-table";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Archive,
  Copy,
  Download,
  FileText,
  FolderOpen,
  GitCompare,
  MoreVertical,
  Play,
  Plus,
  RotateCw,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/app/atoms/Button";
import { Checkbox, SearchInput } from "@/components/app/atoms/Field";
import { QuotaMeter } from "@/components/app/atoms/Misc";
import { StatusChip } from "@/components/app/atoms/StatusChip";
import { Banner, BulkBar } from "@/components/app/molecules/Cards";
import {
  DensityToggle,
  FacetMenu,
  FilterChip,
  type Density,
} from "@/components/app/molecules/Controls";
import {
  ConfirmModal,
  Menu,
  Popover,
} from "@/components/app/molecules/Overlays";
import { toast } from "@/components/app/molecules/Toast";
import { STATUS } from "@/components/app/atoms/StatusChip";
import { useSession } from "@/lib/auth/session";
import { dateTime, isCancelled, wizardHref, type RunV as Run } from "@/lib/app/adapters/ecl";
import { allRuns, useArchive, useDeleteRun, useDuplicate, useQuota, useRerun, useRetryCompute, useRunList, type RunFilter } from "@/lib/hooks/ecl-runs";
import { useUrlParams, useUrlSearch } from "@/components/app/screens/run/parts";
import { EclHeader, EclTabs } from "./parts";

const features = tableFeatures({
  rowSortingFeature, rowSelectionFeature, columnVisibilityFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic },
});
const fmt = (n: number) =>
  n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
const errMsg = (e: unknown) => toast(e instanceof Error && e.message ? e.message : "Something went wrong. Try again.");
const PAGE = 50;
const COMPUTED = new Set(["needs_review", "returned", "signed_off", "archived", "complete"]);
const list = (v: string | null) => (v ? v.split(",").filter(Boolean) : []);
const COL_LABEL: Record<string, string> = {
  run: "Run",
  reportingDate: "Reporting date",
  status: "Status",
  loans: "Loans",
  totalEcl: "Total ECL",
  delta: "Δ vs prior",
  engine: "Engine",
  updated: "Updated",
};

function csv(rows: Run[]) {
  const q = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = [
    [
      "Run",
      "Name",
      "Author",
      "Reporting date",
      "Status",
      "Loans",
      "Total ECL",
      "Delta vs prior %",
      "Engine",
      "Updated",
    ],
    ...rows.map((r) => [
      r.ref,
      r.name,
      r.author.name,
      r.reportingDate,
      STATUS[r.status][0],
      r.loans,
      r.totalEcl,
      r.deltaPct,
      r.engine,
      r.updatedAt,
    ]),
  ];
  const a = Object.assign(document.createElement("a"), {
    href: URL.createObjectURL(
      new Blob([lines.map((l) => l.map(q).join(",")).join("\n")], {
        type: "text/csv",
      }),
    ),
    download: "ecl-runs.csv",
  });
  a.click();
  URL.revokeObjectURL(a.href);
}

/** /ecl/runs: server filters (q, status, year, creator) in the URL, keyset pages of 50, facets drive the filter menus. */
export function RunsScreen() {
  "use no memo"; // TanStack Table returns unmemoizable functions
  const router = useRouter();
  const { workspace } = useSession();
  const [sp, set] = useUrlParams();
  const [q, setQ, qUrl] = useUrlSearch();
  const statuses = list(sp.get("status"));
  const years = list(sp.get("year"));
  const creators = list(sp.get("creator"));
  const filter: RunFilter = { q: qUrl || undefined, status: statuses.join(",") || undefined, year: years.join(",") || undefined, creator: creators.join(",") || undefined, limit: PAGE };
  const fkey = JSON.stringify(filter);
  // Cursor stack for Prev/Next; reset whenever the filters change.
  const [pg, setPg] = useState<{ key: string; stack: string[] }>({ key: fkey, stack: [] });
  const stack = pg.key === fkey ? pg.stack : [];
  const cursor = stack.at(-1);
  const page = useRunList(filter, cursor);
  const failedQ = useRunList({ status: "failed", limit: 1 });
  const quota = useQuota();
  const rerun = useRerun(), duplicate = useDuplicate(), del = useDeleteRun(), archive = useArchive(), retry = useRetryCompute();
  const [density, setDensity] = useState<Density>("comfortable");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [visibility, setVisibility] = useState<ColumnVisibilityState>({});
  const [selection, setSelection] = useState<RowSelectionState>({});
  const [toDelete, setToDelete] = useState<Run | null>(null);
  const [exporting, setExporting] = useState(false);
  const data = useMemo(() => page.data?.runs ?? [], [page.data]);
  const facets = page.data?.facets;
  const failed = failedQ.data?.runs[0];
  const setList = (k: "status" | "year" | "creator", v: string[]) => (setSelection({}), set({ [k]: v.join(",") || null }));
  const open = (r: { id: string }) => router.push(`/ecl/runs/${r.id}`);
  const onRerun = (r: Run) => rerun.mutate(r.id, { onSuccess: (n) => (toast(`${n.ref} created from ${r.ref}`), open(n)), onError: errMsg });
  const onDuplicate = (r: Run) => duplicate.mutate(r.id, { onSuccess: (n) => (toast(`${n.ref} drafted from ${r.ref}`), router.push(wizardHref({ id: n.id, stepNo: n.step }))), onError: errMsg });
  const onArchive = (rs: Run[]) => Promise.allSettled(rs.map((r) => archive.mutateAsync(r.id))).then((res) => {
    const ok = res.filter((x) => x.status === "fulfilled").length;
    const bad = res.find((x): x is PromiseRejectedResult => x.status === "rejected");
    if (ok) toast(`${ok} run${ok === 1 ? "" : "s"} archived`);
    if (bad) errMsg(bad.reason);
    setSelection({});
  });
  const exportCsv = async () => {
    setExporting(true);
    try { csv(await allRuns({ ...filter, limit: undefined })); } catch (e) { errMsg(e); } finally { setExporting(false); }
  };

  const columns = useMemo<ColumnDef<typeof features, Run, unknown>[]>(
    () => [
      {
        id: "select",
        enableSorting: false,
        enableHiding: false,
        header: ({ table }) => (
          <Checkbox
            label={<span className="sr-only">Select all runs</span>}
            checked={table.getIsAllRowsSelected()}
            onChange={table.getToggleAllRowsSelectedHandler()}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            label={<span className="sr-only">Select {row.original.ref}</span>}
            checked={row.getIsSelected()}
            onChange={row.getToggleSelectedHandler()}
          />
        ),
      },
      {
        id: "run",
        accessorFn: (r) => r.ref,
        header: "Run",
        cell: ({ row: { original: r } }) => (
          <span className="flex items-center gap-3">
            <FileText
              aria-hidden
              strokeWidth={1.25}
              className="size-5 shrink-0 text-subtle"
            />
            <span className="max-w-64 min-w-0">
              <Link
                href={`/ecl/runs/${r.id}`}
                className="block truncate font-mono text-[0.8rem] font-medium text-ink hover:text-blue hover:underline focus-visible:outline-2 focus-visible:outline-blue"
                title={r.name}
              >
                {r.ref} <span className="font-ui font-normal text-body">· {r.name}</span>
              </Link>
              <span className="block truncate font-mono text-[0.66rem] text-body">
                {r.author.name}
              </span>
            </span>
          </span>
        ),
      },
      {
        id: "reportingDate",
        accessorFn: (r) => Date.parse(r.reportingDate) || 0,
        header: "Reporting date",
        cell: ({ row }) => row.original.reportingDate || "-",
      },
      {
        id: "status",
        accessorFn: (r) => STATUS[r.status][0],
        header: "Status",
        cell: ({ row: { original: r } }) => (
          <span className="flex items-center gap-1.5">
            <StatusChip status={r.status}>
              {r.step ? `${STATUS[r.status][0]} · ${r.step}` : undefined}
            </StatusChip>
            {r.sample && (
              <span className="inline-flex h-6 items-center border border-line-2 px-1.5 font-mono text-[0.62rem] tracking-[0.05em] text-body uppercase">
                Sample
              </span>
            )}
          </span>
        ),
      },
      {
        id: "loans",
        accessorFn: (r) => r.loans ?? -1,
        header: "Loans",
        meta: "right",
        cell: ({ row: { original: r } }) =>
          r.loans == null ? "-" : r.loans.toLocaleString("en-US"),
      },
      {
        id: "totalEcl",
        accessorFn: (r) => r.totalEcl ?? -1,
        header: "Total ECL",
        meta: "right",
        cell: ({ row: { original: r } }) =>
          r.totalEcl == null ? (
            <span className="font-ui text-body">Not computed</span>
          ) : (
            <>
              {fmt(r.totalEcl)} <span className="text-subtle">{r.currency}</span>
            </>
          ),
      },
      {
        id: "delta",
        accessorFn: (r) => r.deltaPct ?? -Infinity,
        header: "Δ vs prior",
        meta: "right",
        cell: ({ row: { original: r } }) =>
          r.deltaPct == null ? (
            <span className="text-subtle">-</span>
          ) : (
            <span className={r.deltaPct > 0 ? "text-s1-ink" : "text-bad"}>
              <span aria-label={r.deltaPct > 0 ? "up" : "down"}>
                {r.deltaPct > 0 ? "▲" : "▼"}
              </span>{" "}
              {Math.abs(r.deltaPct).toFixed(1)}%
            </span>
          ),
      },
      { id: "engine", accessorFn: (r) => r.engine, header: "Engine" },
      // Fixture order is newest first, so the index is the update order.
      {
        id: "updated",
        accessorFn: (r) => Date.parse(r.updatedAt),
        header: "Updated",
        cell: ({ row }) => row.original.updated,
      },
      {
        id: "actions",
        enableSorting: false,
        enableHiding: false,
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row: { original: r } }) => {
          const draft = r.status === "draft";
          return (
            <Menu
              trigger={
                <button
                  type="button"
                  aria-label={`Actions for ${r.id}`}
                  className="grid size-8 place-items-center text-body hover:bg-fill hover:text-ink focus-visible:outline-2 focus-visible:outline-blue data-[state=open]:bg-fill"
                >
                  <MoreVertical strokeWidth={1.5} className="size-4" />
                </button>
              }
              items={[
                {
                  label: "Open",
                  icon: FolderOpen,
                  onSelect: () => router.push(`/ecl/runs/${r.id}`),
                },
                ...(draft
                  ? [
                      {
                        label: r.step ? `Continue (${r.step.replace(/ · .*/, "")})` : "Continue",
                        icon: Play,
                        onSelect: () => router.push(wizardHref({ id: r.id, stepNo: r.stepNo, failure: r.failure })),
                      },
                    ]
                  : []),
                {
                  label: "Duplicate as new run",
                  icon: Copy,
                  onSelect: () => onDuplicate(r),
                },
                ...(COMPUTED.has(r.status)
                  ? [
                      { label: "Rerun", icon: RotateCw, onSelect: () => onRerun(r) },
                      { label: "Compare with…", icon: GitCompare, onSelect: () => router.push(`/ecl/compare?a=${r.id}`) },
                    ]
                  : []),
                ...(r.status === "signed_off"
                  ? [{ label: "Archive", icon: Archive, onSelect: () => void onArchive([r]) }]
                  : []),
                ...(draft
                  ? [
                      "separator" as const,
                      {
                        label: "Delete draft",
                        icon: Trash2,
                        danger: true,
                        onSelect: () => setToDelete(r),
                      },
                    ]
                  : []),
              ]}
            />
          );
        },
      },
    ],
    [router], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const table = useTable({
    features, data, columns,
    getRowId: (r) => r.id,
    state: { sorting, columnVisibility: visibility, rowSelection: selection },
    onSortingChange: setSorting,
    onColumnVisibilityChange: setVisibility,
    onRowSelectionChange: setSelection,
  });

  const selected = data.filter((r) => selection[r.id]);
  const filtered = !!(qUrl || statuses.length || years.length || creators.length);
  const total = page.data?.total ?? 0;
  const from = stack.length * PAGE;
  const rowH = density === "compact" ? "h-10" : "h-14";

  return (
    <div className="mx-auto max-w-[1400px] pb-20">
      <EclHeader
        title="Runs"
        sub={`Every ECL run in ${workspace.name || "your workspace"}, newest first.`}
        actions={
          <>
            {quota.data && quota.data.limit != null && (
              <QuotaMeter
                used={quota.data.used}
                total={quota.data.limit}
                label="Runs this month"
                className="w-48"
              />
            )}
            <Button variant="primary" href="/ecl/runs/new">
              New run <Plus strokeWidth={1.5} className="size-3.5" />
            </Button>
          </>
        }
      />
      <EclTabs active="/ecl/runs" />

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <SearchInput
          placeholder="Search runs, IDs or periods"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="w-64 [&_input]:h-8"
        />
        <FacetMenu
          label="Status"
          selected={statuses}
          onChange={(v) => setList("status", v)}
          options={(facets?.status ?? []).map((f) => ({ value: f.value, label: f.label, count: f.count }))}
        />
        <FacetMenu
          label="Year"
          selected={years}
          onChange={(v) => setList("year", v)}
          options={(facets?.year ?? []).map((f) => ({ value: f.value, label: f.label, count: f.count }))}
        />
        <FacetMenu
          label="Creator"
          selected={creators}
          onChange={(v) => setList("creator", v)}
          options={(facets?.creator ?? []).map((f) => ({ value: f.value, label: f.label, count: f.count }))}
        />
        {statuses.map((v) => (
          <FilterChip key={v} label="Status" value={facets?.status.find((f) => f.value === v)?.label ?? v} onRemove={() => setList("status", statuses.filter((x) => x !== v))} />
        ))}
        {years.map((v) => (
          <FilterChip key={v} label="Year" value={v || "No date"} onRemove={() => setList("year", years.filter((x) => x !== v))} />
        ))}
        {creators.map((v) => (
          <FilterChip key={v} label="Creator" value={facets?.creator.find((f) => f.value === v)?.label ?? "Unknown"} onRemove={() => setList("creator", creators.filter((x) => x !== v))} />
        ))}
        {filtered ? (
          <button
            type="button"
            onClick={() => (setQ(""), set({ q: null, status: null, year: null, creator: null }))}
            className="px-2 font-mono text-[0.72rem] text-blue uppercase hover:underline focus-visible:outline-2 focus-visible:outline-blue"
          >
            Clear
          </button>
        ) : null}
        <span className="ml-auto flex items-center gap-2">
          <DensityToggle value={density} onChange={setDensity} />
          <Popover
            align="end"
            className="min-w-48 p-2"
            trigger={
              <button
                type="button"
                aria-label="Column settings"
                className="grid size-8 place-items-center border border-line-2 bg-white hover:border-ink focus-visible:outline-2 focus-visible:outline-blue"
              >
                <SlidersHorizontal strokeWidth={1.5} className="size-4" />
              </button>
            }
          >
            <fieldset className="grid gap-1">
              <legend className="mb-1 font-mono text-[0.66rem] text-body uppercase">
                Columns
              </legend>
              {table
                .getAllLeafColumns()
                .filter((c) => c.getCanHide())
                .map((c) => (
                  <Checkbox
                    key={c.id}
                    label={COL_LABEL[c.id]}
                    checked={c.getIsVisible()}
                    onChange={c.getToggleVisibilityHandler()}
                  />
                ))}
            </fieldset>
          </Popover>
          <Button size="sm" className="h-8" loading={exporting} onClick={() => void exportCsv()} disabledReason={total ? undefined : "No runs to export"}>
            Export <Download strokeWidth={1.5} className="size-3.5" />
          </Button>
        </span>
      </div>

      {failed?.failure && (
        <Banner
          tone="danger"
          className="mt-4"
          action={
            <>
              <Button href={wizardHref(failed)}>Edit inputs</Button>
              <Button variant="primary" loading={retry.isPending} onClick={() => retry.mutate(failed.id, { onSuccess: () => toast(`${failed.ref} queued for compute`), onError: errMsg })}>
                Retry
              </Button>
            </>
          }
        >
          <p>
            <b>
              <Link href={`/ecl/runs/${failed.id}`} className="hover:underline">{failed.ref}</Link>{isCancelled(failed.failure) || /step failed/i.test(failed.failure.message) ? "" : ` ${failed.failure.stage?.toUpperCase() ?? "Run"} step failed:`}
            </b>{" "}
            {failed.failure.message}
          </p>
          <p className="mt-0.5 font-mono text-[0.66rem] tracking-[0.04em] text-body uppercase">
            {failed.failure.stage ? `Stage ${failed.failure.stage.toUpperCase()} · ` : ""}{failed.failure.affectedLoans != null && `${failed.failure.affectedLoans.toLocaleString("en-US")} loans affected · `}{failed.failure.ref && !isCancelled(failed.failure) && <>Ref <span className="normal-case">{failed.failure.ref}</span> · </>}{failed.failure.at ? dateTime(failed.failure.at) : failed.updated}
          </p>
        </Banner>
      )}

      <div className="mt-4 overflow-x-auto border border-line">
        <table className="w-full min-w-[960px] font-mono text-[0.75rem] text-ink tabular-nums">
          <thead className="bg-white">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id} className="h-11 border-b border-line">
                {hg.headers.map((h) => {
                  const s = h.column.getIsSorted();
                  const right = h.column.columnDef.meta === "right";
                  return (
                    <th
                      key={h.id}
                      scope="col"
                      aria-sort={
                        s === "asc"
                          ? "ascending"
                          : s === "desc"
                            ? "descending"
                            : undefined
                      }
                      className={cn(
                        "border-l border-line px-2.5 whitespace-nowrap text-[0.68rem] font-medium tracking-[0.05em] uppercase first:border-l-0",
                        right ? "text-right" : "text-left",
                        (h.id === "select" || h.id === "actions") && "w-12",
                      )}
                    >
                      {h.column.getCanSort() ? (
                        <button
                          type="button"
                          onClick={h.column.getToggleSortingHandler()}
                          className={cn(
                            "inline-flex items-center gap-1.5 uppercase hover:text-blue focus-visible:outline-2 focus-visible:outline-blue",
                            right && "flex-row-reverse",
                          )}
                        >
                          {flexRender(
                            h.column.columnDef.header,
                            h.getContext(),
                          )}
                          {s === "asc" ? (
                            <ArrowUp aria-hidden className="size-3" />
                          ) : s === "desc" ? (
                            <ArrowDown aria-hidden className="size-3" />
                          ) : (
                            <ArrowUpDown
                              aria-hidden
                              className="size-3 text-subtle"
                            />
                          )}
                        </button>
                      ) : (
                        flexRender(h.column.columnDef.header, h.getContext())
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className={cn(
                  rowH,
                  "border-b border-line last:border-b-0",
                  row.getIsSelected() ? "bg-wash" : "hover:bg-fill",
                )}
              >
                {row.getVisibleCells().map((c, i) => (
                  <td
                    key={c.id}
                    className={cn(
                      "px-2.5 whitespace-nowrap",
                      c.column.columnDef.meta === "right" && "text-right",
                      i === 0 &&
                        row.original.status === "failed" &&
                        "relative before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-bad",
                    )}
                  >
                    {flexRender(c.column.columnDef.cell, c.getContext())}
                  </td>
                ))}
              </tr>
            ))}
            {!data.length && (
              <tr>
                <td
                  colSpan={columns.length}
                  className="h-24 text-center font-ui text-sm text-body"
                >
                  {page.isPending ? "Loading runs…" : page.isError ? `Runs didn't load: ${page.error.message}` : filtered ? "No runs match these filters." : "No runs yet. Start your first run."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <nav
        aria-label="Pagination"
        className="mt-4 flex items-center gap-3 font-mono text-[0.72rem] tracking-[0.05em] text-body uppercase tabular-nums"
      >
        <span>
          Viewing {data.length ? from + 1 : 0}-{from + data.length} of {total.toLocaleString("en-US")} runs
        </span>
        <span className="ml-auto" />
        <button
          type="button"
          disabled={!stack.length}
          onClick={() => (setSelection({}), setPg({ key: fkey, stack: stack.slice(0, -1) }))}
          className="text-blue hover:underline focus-visible:outline-2 focus-visible:outline-blue disabled:text-line-2"
        >
          Prev
        </button>
        <span aria-current="page">
          Page {stack.length + 1} of {Math.max(1, Math.ceil(total / PAGE))}
        </span>
        <button
          type="button"
          disabled={!page.data?.next}
          onClick={() => (setSelection({}), setPg({ key: fkey, stack: [...stack, page.data!.next!] }))}
          className="text-blue hover:underline focus-visible:outline-2 focus-visible:outline-blue disabled:text-line-2"
        >
          Next
        </button>
      </nav>

      <BulkBar
        count={selected.length}
        onClear={() => setSelection({})}
        className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2"
      >
        {([
          ["Compare", () => router.push(selected.length >= 2 ? `/ecl/compare?a=${selected[0].id}&b=${selected[1].id}` : `/ecl/compare?a=${selected[0]?.id ?? ""}`)],
          ["Export", () => csv(selected)],
          ...(selected.every((r) => r.status === "signed_off") ? [["Archive", () => void onArchive(selected)]] : []),
        ] as [string, () => void][]).map(([l, fn]) => (
          <button
            key={l}
            type="button"
            onClick={fn}
            className="h-8 border-l border-white/20 px-4 font-mono text-[0.72rem] tracking-[0.05em] uppercase hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-blue-soft"
          >
            {l}
          </button>
        ))}
      </BulkBar>

      <ConfirmModal
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        danger
        confirmLabel="Delete draft"
        title={`Delete ${toDelete?.ref}?`}
        description={`“${toDelete?.name}” and its uploaded files are removed. This can't be undone.`}
        onConfirm={() => {
          if (!toDelete) return;
          const r = toDelete;
          del.mutate(r.id, {
            onSuccess: () => {
              setSelection((s) => {
                const rest = { ...s };
                delete rest[r.id];
                return rest;
              });
              toast(`${r.ref} deleted`);
            },
            onError: errMsg,
          });
        }}
      />
    </div>
  );
}
