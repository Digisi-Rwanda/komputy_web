"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { ColumnDef, Row } from "@tanstack/react-table";
import {
  AlertTriangle,
  Calculator,
  ChevronDown,
  CircleDot,
  Download,
  MoreHorizontal,
  Search,
  SearchX,
  Calendar,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { FilterList } from "@/components/composed/filter/filter-list";
import { FilterSelect } from "@/components/composed/filter/filter-select";
import type { Filter as FilterConfig } from "@/components/composed/filter/types";
import { EditColumnsButton } from "@/components/composed/table/edit-columns-button";
import { Table, useTable } from "@/components/composed/table/table";
import { EmptyState } from "@/components/composed/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover } from "@/components/ui/popover";
import { ToggleGroup } from "@/components/ui/toggle-group";
import { LinkButton } from "@/components/komputy/ecl/link-button";
import {
  RUN_STATUS,
  RunStatusBadge,
} from "@/components/komputy/ecl/run-status";
import { download, toCsv } from "@/lib/csv";
import { EclPage } from "@/components/komputy/ecl/ecl-header";
import { RunsActions } from "@/components/komputy/ecl/runs-actions";
import { QueryState } from "@/components/komputy/ecl-run/ui";
import { allRuns, useArchive, useComputeAny, useDeleteRun, useDuplicate, useEclAccess, useRerun, useRunList, type RunQuery } from "@/lib/ecl/runs";
import type { EclRun as Run } from "@/lib/ecl/types";
import { isComputed } from "@/lib/entitlements";
import { addDecimal, date, moneyFromDecimal } from "@/lib/format";
import { cn } from "@/lib/utils";

type Active = {
  key: string;
  values: string[];
  operator: "IS" | "IS_NOT" | "IS_ONE_OF" | "IS_NOT_ONE_OF";
};
const STEP_SLUG = [
  "setup",
  "pd",
  "lgd",
  "ead",
  "review",
  "compute",
  "sign-off",
];
const ago = (iso: string, now = Date.now()) => {
  const h = Math.round((now - Date.parse(iso)) / 36e5);
  return h < 24 ? `${Math.max(1, h)} h ago` : date(iso.slice(0, 10));
};
const exportRuns = (rows: Run[]) =>
  download(
    `komputy-runs-${rows.length}.csv`,
    toCsv([
      [
        "Run",
        "Name",
        "Reporting date",
        "Status",
        "Loans",
        "Total ECL USD",
        "Engine",
        "Created by",
      ],
      ...rows.map((r) => [
        r.ref,
        r.name,
        r.reportingDate,
        RUN_STATUS[r.status][1],
        r.loans,
        r.totalEcl ?? "",
        r.engine,
        r.createdBy,
      ]),
    ]),
  );
const withOp = (f: Active): Active => {
  const neg = f.operator.startsWith("IS_NOT"),
    many = f.values.length > 1;
  return {
    ...f,
    operator: neg
      ? many
        ? "IS_NOT_ONE_OF"
        : "IS_NOT"
      : many
        ? "IS_ONE_OF"
        : "IS",
  };
};

function RowMenu({ r, href }: { r: Run; href: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const rerun = useRerun(), dup = useDuplicate(), del = useDeleteRun(), arch = useArchive();
  const { canPrepare, canReview, admin } = useEclAccess();
  const fail = (e: Error) => toast.error(e.message);
  const item = (
    label: string,
    fn: () => void,
    opts: { disabled?: boolean; danger?: boolean } = {},
  ) => (
    <button
      type="button"
      disabled={opts.disabled}
      onClick={() => {
        setOpen(false);
        fn();
      }}
      className={cn(
        "w-full rounded-md px-2.5 py-1.5 text-left text-sm hover:bg-bg-muted disabled:cursor-not-allowed disabled:opacity-50",
        opts.danger ? "text-content-error" : "text-content-default",
      )}
    >
      {label}
    </button>
  );
  return (
    <Popover
      openPopover={open}
      setOpenPopover={setOpen}
      align="end"
      content={
        <div className="flex w-52 flex-col p-1">
          {item("Open", () => router.push(href))}
          {item(
            "Duplicate as new run",
            () => dup.mutate({ id: r.id }, { onSuccess: (n) => { toast.success("Draft created with the same settings"); router.push(`/ecl/runs/new/setup?run=${n.id}`); }, onError: fail }),
            { disabled: !canPrepare },
          )}
          {item(
            "Rerun",
            () => rerun.mutate({ id: r.id }, { onSuccess: (n) => { toast.success("Rerun created with the same inputs"); router.push(`/ecl/runs/new/review?run=${n.id}`); }, onError: fail }),
            { disabled: !canPrepare || !isComputed(r) },
          )}
          {item(
            "Compare with...",
            () => router.push(`/ecl/compare?a=${r.id}`),
            { disabled: !r.totalEcl },
          )}
          <div className="my-1 border-t border-border-subtle" />
          {r.status === "draft"
            ? item("Delete draft", () => del.mutate(r.id, { onSuccess: () => toast(`Draft ${r.ref} deleted`), onError: fail }), {
                danger: true,
                disabled: !admin,
              })
            : item("Archive", () => arch.mutate(r.id, { onSuccess: () => toast(`${r.ref} archived`), onError: fail }), {
                disabled: r.status !== "signed-off" || !canReview,
              })}
        </div>
      }
    >
      <button
        type="button"
        aria-label={`Actions for ${r.id}`}
        className="flex size-7 items-center justify-center rounded-md text-content-subtle hover:bg-bg-muted"
      >
        <MoreHorizontal className="size-4" />
      </button>
    </Popover>
  );
}

/** Runs list: server search, filters (status, year, creator; IS / IS NOT), offset paging, density, columns, export, bulk actions, row menu, failure details. */
export function RunsTable() {
  const router = useRouter();
  const retry = useComputeAny(), arch = useArchive();
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  useEffect(() => { const t = setTimeout(() => setSearch(q.trim()), 250); return () => clearTimeout(t); }, [q]);
  const [active, setActive] = useState<Active[]>([]);
  const [density, setDensity] = useState("comfortable");
  const [closed, setClosed] = useState<string[]>([]); // failure details start open
  const [pagination, setPagination] = useState({ pageIndex: 1, pageSize: 8 });
  const [columnVisibility, setColumnVisibility] = useState({});
  const [selected, setSelected] = useState<Run[]>([]);

  const val = (k: string) => active.find((f) => f.key === k)?.values.join(",");
  const filter: RunQuery = {
    q: search || undefined,
    status: val("status"),
    year: val("year"),
    creator: val("creator"),
    not: active.filter((f) => f.operator.startsWith("IS_NOT")).map((f) => f.key).join(",") || undefined,
  };
  useEffect(() => setPagination((p) => ({ ...p, pageIndex: 1 })), [JSON.stringify(filter)]); // eslint-disable-line react-hooks/exhaustive-deps
  const list = useRunList({ ...filter, offset: (pagination.pageIndex - 1) * pagination.pageSize, limit: pagination.pageSize });
  const loading = list.isPending;
  const rows = list.data?.items ?? [];
  const total = list.data?.total ?? 0;
  const facets = list.data?.facets ?? { status: [], year: [], creator: [] };
  const filtered = !!search || active.length > 0;

  const filters: FilterConfig[] = [
    {
      key: "status",
      icon: CircleDot,
      label: "Status",
      options: (Object.keys(RUN_STATUS) as Run["status"][]).map((s) => ({
        value: s,
        label: RUN_STATUS[s][1],
        right: facets.status.find((x) => x.value === s)?.n,
      })),
    },
    {
      key: "year",
      icon: Calendar,
      label: "Reporting date",
      options: facets.year.map((y) => ({ value: y.value, label: y.value, right: y.n })),
    },
    {
      key: "creator",
      icon: User,
      label: "Created by",
      options: facets.creator.map((c) => ({ value: c.value, label: c.label || "Unknown", right: c.n })),
    },
  ];
  const fx = {
    onSelect: (key: string, value: string | string[]) =>
      setActive((prev) => {
        const ex = prev.find((f) => f.key === key);
        const next = withOp({
          key,
          values: Array.isArray(value)
            ? value
            : ex
              ? [...ex.values, value]
              : [value],
          operator: ex?.operator ?? "IS",
        });
        return ex
          ? prev.map((f) => (f.key === key ? next : f))
          : [...prev, next];
      }),
    onRemove: (key: string, value: string) =>
      setActive((prev) =>
        prev.flatMap((f) => {
          if (f.key !== key) return [f];
          const values = f.values.filter((v) => v !== value);
          return values.length ? [withOp({ ...f, values })] : [];
        }),
      ),
    onRemoveFilter: (key: string) =>
      setActive((prev) => prev.filter((f) => f.key !== key)),
    onRemoveAll: () => setActive([]),
    onToggleOperator: (key: string) =>
      setActive((prev) =>
        prev.map((f) =>
          f.key === key
            ? withOp({
                ...f,
                operator: f.operator.startsWith("IS_NOT") ? "IS" : "IS_NOT",
              })
            : f,
        ),
      ),
  };
  const clear = () => {
    fx.onRemoveAll();
    setQ("");
  };

  const href = (r: Run) =>
    r.status === "computing"
      ? `/ecl/runs/new/compute?run=${r.id}`
      : r.step && r.status !== "failed"
        ? `/ecl/runs/new/${STEP_SLUG[r.step - 1]}?run=${r.id}`
        : `/ecl/runs/${r.id}/summary`;
  const columns: ColumnDef<Run, unknown>[] = [
    {
      id: "run",
      header: "Run",
      enableHiding: false,
      cell: ({ row: { original: r } }) => (
        <Link
          href={href(r)}
          className="flex items-center gap-3 hover:underline"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-mint-100 text-brand-800">
            <Calculator className="size-4" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-content-emphasis">
              <span className="mr-1 font-mono text-xs text-content-subtle">
                {r.ref}
              </span>
              {r.name}
            </span>
            <span className="block text-xs text-content-subtle">
              {r.createdBy}
            </span>
          </span>
        </Link>
      ),
    },
    {
      id: "date",
      header: "Reporting date",
      cell: ({ row: { original: r } }) => date(r.reportingDate),
    },
    {
      id: "status",
      header: "Status",
      cell: ({ row: { original: r } }) => (
        <span className="inline-flex items-center gap-2">
          <RunStatusBadge status={r.status} />
          {r.step && r.status !== "failed" && (
            <span className="text-xs text-content-subtle">Step {r.step}/7</span>
          )}
        </span>
      ),
    },
    {
      id: "loans",
      header: "Loans",
      cell: ({ row: { original: r } }) => (
        <span className="tabular-nums">{r.loans.toLocaleString("en-US")}</span>
      ),
    },
    {
      id: "ecl",
      header: "Total ECL",
      cell: ({ row: { original: r } }) =>
        r.totalEcl ? (
          <span className="tabular-nums">{moneyFromDecimal(r.totalEcl)} <span className="text-xs text-content-subtle">{r.currency}</span></span>
        ) : (
          <span className="text-content-subtle">Not computed</span>
        ),
    },
    {
      id: "engine",
      header: "Engine",
      cell: ({ row: { original: r } }) => (
        <span className="font-mono text-xs">{r.engine}</span>
      ),
    },
    {
      id: "updated",
      header: "Updated",
      cell: ({ row: { original: r } }) => (
        <span className="text-xs text-content-subtle">{ago(r.updatedAt)}</span>
      ),
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      enableHiding: false,
      cell: ({ row: { original: r } }) => (
        <span className="flex justify-end gap-1">
          {r.status === "failed" && (
            <button
              type="button"
              aria-label={
                !closed.includes(r.id)
                  ? "Hide failure details"
                  : "Show failure details"
              }
              onClick={() =>
                setClosed((o) =>
                  o.includes(r.id) ? o.filter((x) => x !== r.id) : [...o, r.id],
                )
              }
              className="flex size-7 items-center justify-center rounded-md text-content-subtle hover:bg-bg-muted"
            >
              <ChevronDown
                className={cn(
                  "size-4 transition-transform",
                  !closed.includes(r.id) && "rotate-180",
                )}
              />
            </button>
          )}
          <RowMenu r={r} href={href(r)} />
        </span>
      ),
    },
  ];

  const { table, ...tableProps } = useTable<Run>({
    data: loading ? [] : rows,
    columns,
    loading,
    getRowId: (r) => r.id,
    rowCount: total,
    pagination,
    onPaginationChange: setPagination,
    columnVisibility,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: (sel: Row<Run>[]) =>
      setSelected(sel.map((x) => x.original)),
    selectionControls: (t) => (
      <>
        <Button
          variant="secondary"
          size="sm"
          className="h-7 w-fit px-2.5"
          text="Compare"
          disabledTooltip={
            selected.length !== 2
              ? "Select exactly two runs to compare"
              : undefined
          }
          onClick={() =>
            router.push(`/ecl/compare?a=${selected[0].id}&b=${selected[1].id}`)
          }
        />
        <Button
          variant="secondary"
          size="sm"
          className="h-7 w-fit px-2.5"
          text="Export"
          onClick={() => {
            exportRuns(selected);
            t.resetRowSelection();
          }}
        />
        <Button
          variant="secondary"
          size="sm"
          className="h-7 w-fit px-2.5"
          text="Archive"
          onClick={() => {
            const ids = selected.filter((r) => r.status === "signed-off").map((r) => r.id);
            if (!ids.length) { toast.error("Only signed off runs can be archived"); return; }
            void Promise.allSettled(ids.map((id) => arch.mutateAsync(id))).then((rs) =>
              toast(`${rs.filter((x) => x.status === "fulfilled").length} of ${ids.length} runs archived`));
            t.resetRowSelection();
          }}
        />
      </>
    ),
    resourceName: (plural) => (plural ? "runs" : "run"),
    tdClassName: density === "compact" ? "py-1.5" : "py-3",
    emptyState: (
      <EmptyState
        icon={SearchX}
        title="No matching runs"
        description="Try removing a filter or changing the search."
      >
        <Button
          variant="secondary"
          size="sm"
          className="w-fit"
          text="Clear filters"
          onClick={clear}
        />
      </EmptyState>
    ),
  });

  if (list.error) return <QueryState q={list} />;
  if (!loading && total === 0 && !filtered)
    return (
      <div className="rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5 py-12">
        <EmptyState
          icon={Calculator}
          title="No runs yet"
          description="Create a run to upload PD, LGD and EAD data and compute ECL."
        >
          <div className="flex flex-wrap justify-center gap-2">
            <LinkButton href="/ecl/runs/new" variant="brand">
              New run
            </LinkButton>
            <LinkButton href="/ecl/sample?run=1">
              Try with sample data
            </LinkButton>
          </div>
        </EmptyState>
      </div>
    );

  const failures = rows.filter((r) => r.failure && !closed.includes(r.id));
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-content-subtle"
            aria-hidden
          />
          <Input
            className="pl-9"
            placeholder="Search runs"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search runs"
          />
        </div>
        <FilterSelect
          filters={filters}
          activeFilters={active}
          onSelect={fx.onSelect}
          onRemove={fx.onRemove}
          onRemoveFilter={fx.onRemoveFilter}
          isAdvancedFilter
          className="w-full sm:w-fit"
        />
        <div className="ml-auto flex items-center gap-2">
          <ToggleGroup
            options={[
              { value: "comfortable", label: "Comfortable" },
              { value: "compact", label: "Compact" },
            ]}
            selected={density}
            selectAction={setDensity}
          />
          <EditColumnsButton table={table} />
          <Button
            variant="secondary"
            size="sm"
            className="w-fit"
            icon={<Download className="size-4" />}
            text="Export"
            onClick={() => void allRuns(filter).then(exportRuns, (e: Error) => toast.error(e.message))}
          />
        </div>
      </div>
      <FilterList
        filters={filters}
        activeFilters={active}
        onSelect={fx.onSelect}
        onRemove={fx.onRemove}
        onRemoveFilter={fx.onRemoveFilter}
        onRemoveAll={fx.onRemoveAll}
        onToggleOperator={fx.onToggleOperator}
        isAdvancedFilter
      />
      {failures.map((r) => (
        <div
          key={r.id}
          className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[20px] border-l-4 border-content-error bg-bg-default px-4 py-3 shadow-card ring-1 ring-navy-900/5"
        >
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-bg-error text-content-error">
            <AlertTriangle aria-hidden className="size-4" />
          </span>
          <p className="min-w-0 flex-1 basis-[calc(100%-3rem)] text-sm sm:basis-0 text-content-emphasis">
            <span className="mr-1 font-mono text-xs">{r.ref}</span>
            {r.failure!.message}
            <span className="block font-mono text-xs text-content-subtle">
              {r.failure!.stage ? `Stage ${r.failure!.stage.toUpperCase()} · ` : ""}Ref {r.failure!.ref ?? "none"}
            </span>
          </p>
          <Button
            size="sm"
            variant="secondary"
            className="w-fit"
            text="Edit inputs"
            onClick={() => router.push(`/ecl/runs/new/ead?run=${r.id}`)}
          />
          <Button
            size="sm"
            className="w-fit"
            text="Retry"
            loading={retry.isPending && retry.variables === r.id}
            onClick={() => retry.mutate(r.id, { onSuccess: () => toast.success(`${r.ref} queued to retry`), onError: (e) => toast.error(e.message) })}
          />
        </div>
      ))}
      <Table {...tableProps} table={table} />
      <p className="text-xs text-content-subtle">
        {rows.length} shown of {total} runs · total shown{" "}
        {moneyFromDecimal(addDecimal(...rows.map((r) => r.totalEcl)))}{" "}
        {[...new Set(rows.map((r) => r.currency))].join(" / ") || "USD"}
      </p>
    </div>
  );
}

/** Runs page body: GET /ecl/runs (server filters and paging), quota-gated New run. */
export function RunsView() {
  return (
    <EclPage active="/ecl/runs" title="Runs" actions={<RunsActions />}>
      <RunsTable />
    </EclPage>
  );
}
