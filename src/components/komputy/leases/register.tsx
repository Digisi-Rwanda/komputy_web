"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Download, Search, SearchX } from "lucide-react";
import { toast } from "sonner";
import { EditColumnsButton } from "@/components/composed/table/edit-columns-button";
import { EmptyState } from "@/components/composed/empty-state";
import { Table, useTable } from "@/components/composed/table/table";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover } from "@/components/ui/popover";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup } from "@/components/ui/toggle-group";
import { showCode } from "@/lib/code";
import { download, toCsv } from "@/lib/csv";
import { date, moneyFromDecimal as money } from "@/lib/format";
import { fetchRegister, useBulkSubmit, useDeleteView, useRegister, useSaveView, useSavedViews, type RegisterRow as Lease } from "@/lib/leases/register";
import { reviewersOf, useLeasesSetup } from "@/lib/leases/setup";
import type { LeaseStatus } from "@/types/domain";
import { ASSET_CLASSES, LEASE_STATUS, QueryState } from "./lease-ui";

const VIEWS: [string, string][] = [["all", "All"], ["active", "Active"], ["drafts", "Drafts"], ["submitted", "Submitted"], ["expiring", "Expiring"]];
const PAGE = 10;

const exportRows = (list: Lease[]) =>
  download(
    "lease-register.csv",
    toCsv([
      [
        "Lease ID",
        "Name",
        "Counterparty",
        "Asset class",
        "Commencement",
        "End",
        "Liability",
        "Status",
      ],
      ...list.map((l) => [
        l.code,
        l.name,
        l.counterparty,
        l.assetClassLabel,
        l.start ?? "",
        l.end ?? "",
        l.liability ?? "",
        LEASE_STATUS[l.status][1],
      ]),
    ]),
  );

const columns: ColumnDef<Lease, unknown>[] = [
  {
    id: "lease",
    header: "Lease",
    accessorFn: (l) => l.name,
    cell: ({ row: { original: l } }) => (
      <Link
        href={`/leases/register/${l.id}/summary`}
        className="flex flex-col hover:underline"
      >
        <span className="text-content-emphasis">{l.name}</span>
        <span className="font-mono text-xs text-content-subtle">
          {showCode(l.code)}
        </span>
      </Link>
    ),
  },
  {
    id: "counterparty",
    header: "Counterparty",
    accessorFn: (l) => l.counterparty,
  },
  {
    id: "class",
    header: "Asset class",
    accessorFn: (l) => l.assetClassLabel,
    cell: ({ row: { original: l } }) =>
      l.exempt ? (
        <Badge variant="gray">Exempt ({l.exempt})</Badge>
      ) : (
        l.assetClassLabel
      ),
  },
  {
    id: "start",
    header: "Commencement",
    accessorFn: (l) => l.start ?? "",
    cell: ({ row: { original: l } }) => (l.start ? date(l.start) : "Not set"),
  },
  {
    id: "end",
    header: "End",
    accessorFn: (l) => l.end ?? "",
    cell: ({ row: { original: l } }) => (l.end ? date(l.end) : "Not set"),
  },
  {
    id: "liability",
    header: "Liability",
    accessorFn: (l) => Number(l.liability ?? 0),
    cell: ({ row: { original: l } }) => (
      <span className="block text-right tabular-nums">
        {l.liability != null ? money(l.liability) : "Not calculated"}
      </span>
    ),
  },
  {
    id: "status",
    header: "Status",
    accessorFn: (l) => l.status,
    cell: ({ row: { original: l } }) => (
      <ToneBadge tone={LEASE_STATUS[l.status][0]}>
        {LEASE_STATUS[l.status][1]}
      </ToneBadge>
    ),
  },
];

/** LA-03 register: saved views, search, filters, density, columns, export, bulk actions, filtered total, save view. */
export function Register({ initialView }: { initialView: string }) {
  const [view, setView] = useState(
    VIEWS.some((v) => v[0] === initialView) ? initialView : "all",
  );
  const [q, setQ] = useState(""),
    [cls, setCls] = useState(""),
    [status, setStatus] = useState("");
  const [density, setDensity] = useState("comfortable");
  const [savedId, setSavedId] = useState("");
  const views = useSavedViews(), saveView = useSaveView(), deleteView = useDeleteView();
  const saved = views.data ?? [];
  const reviewers = reviewersOf(useLeasesSetup().data), submit = useBulkSubmit();
  const [approverId, setApproverId] = useState("");
  const approver = reviewers.find((m) => m.id === approverId) ?? reviewers[0];
  const [vName, setVName] = useState("Property expiring 2027"),
    [share, setShare] = useState(true),
    [saveOpen, setSaveOpen] = useState(false);
  const [pagination, setPagination] = useState({
    pageIndex: 1,
    pageSize: PAGE,
  });
  useEffect(() => setPagination((p) => ({ ...p, pageIndex: 1 })), [q, cls, status]);
  const filter = savedId ? { view: "all", savedViewId: savedId } : { view, q: q.trim(), assetClass: cls, status };
  const reg = useRegister({ ...filter, page: pagination.pageIndex, pageSize: PAGE });
  const rows = reg.data?.items ?? [];
  const { table, ...tableProps } = useTable<Lease>({
    data: rows,
    columns,
    getRowId: (l) => l.id,
    rowCount: reg.data?.total ?? 0,
    pagination,
    onPaginationChange: setPagination,
    resourceName: (p) => (p ? "leases" : "lease"),
    tdClassName: density === "compact" ? "py-1" : undefined,
    selectionControls: (t) => {
      const sel = t.getSelectedRowModel().rows.map((r) => r.original),
        drafts = sel.every((l) => l.status === "draft");
      return (
        <>
          <Button
            variant="secondary"
            className="h-7 w-auto px-2.5"
            text="Export"
            onClick={() => {
              exportRows(sel);
              t.resetRowSelection();
            }}
          />
          <Select
            aria-label="Reviewer"
            className="h-7 w-40 text-xs"
            value={approver?.id ?? ""}
            onChange={(e) => setApproverId(e.target.value)}
          >
            {reviewers.length ? reviewers.map((m) => <option key={m.id} value={m.id}>{m.name}</option>) : <option value="">No reviewer available</option>}
          </Select>
          <Button
            variant="secondary"
            className="h-7 w-auto px-2.5"
            text="Submit"
            loading={submit.isPending}
            disabledTooltip={
              drafts ? undefined : "Only drafts can be submitted"
            }
            onClick={() => {
              if (!approver) return void toast.error("No reviewer is available to approve these leases.");
              submit.mutate(
                { items: sel.map((l) => ({ id: l.id, rev: l.rev })), approverId: approver.id },
                {
                  onSuccess: ({ submitted, failed }) => {
                    if (failed.length) toast.error(`${failed.length} not submitted: ${failed[0].message}`);
                    if (submitted.length) toast.success(`${submitted.length} leases submitted to ${approver.name}`);
                    t.resetRowSelection();
                  },
                  onError: (e) => toast.error(e.message),
                },
              );
            }}
          />
        </>
      );
    },
  });
  const clear = () => {
    setQ("");
    setCls("");
    setStatus("");
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {/* status pills scroll sideways on phones instead of widening the page */}
        <div className="scrollbar-hide max-w-full overflow-x-auto">
        <ToggleGroup
          selected={view}
          selectAction={(v) => {
            const sv = saved.find((x) => x.id === v);
            setSavedId(sv ? sv.id : "");
            setView(v);
            setPagination((p) => ({ ...p, pageIndex: 1 }));
          }}
          options={[
            ...VIEWS.map(([id, label]) => ({
              value: id,
              label,
              badge: (
                <span className="ml-1 text-xs text-content-subtle">
                  {reg.data?.counts[id] ?? ""}
                </span>
              ),
            })),
            ...saved.map((s) => ({ value: s.id, label: s.name })),
          ]}
        />
        </div>
        <Popover
          openPopover={saveOpen}
          setOpenPopover={setSaveOpen}
          align="start"
          content={
            <div className="flex w-72 flex-col gap-3 p-3">
              <label className="flex flex-col gap-1.5 text-sm text-content-default">
                View name
                <Input
                  value={vName}
                  onChange={(e) => setVName(e.target.value)}
                />
              </label>
              <label className="flex items-center justify-between text-sm text-content-default">
                Share with workspace
                <Switch
                  checked={share}
                  fn={setShare}
                  aria-label="Share with workspace"
                />
              </label>
              <Button
                size="sm"
                text="Save view"
                disabled={!vName.trim()}
                loading={saveView.isPending}
                onClick={() =>
                  saveView.mutate(
                    { name: vName.trim(), shared: share, query: new URLSearchParams(Object.entries({ view, q: q.trim(), assetClass: cls, status }).filter(([, v]) => v)).toString() },
                    {
                      onSuccess: () => { setSaveOpen(false); toast.success(`View "${vName.trim()}" saved`); },
                      onError: (e) => toast.error(e.message),
                    },
                  )
                }
              />
            </div>
          }
        >
          <Button
            variant="outline"
            size="sm"
            className="w-auto"
            text="+ Save view"
            onClick={() => setSaveOpen(!saveOpen)}
          />
        </Popover>
        {saved.find((x) => x.id === savedId)?.mine && (
          <Button
            variant="outline"
            size="sm"
            className="w-auto"
            text="Delete view"
            onClick={() => deleteView.mutate(savedId, { onSuccess: () => { setSavedId(""); setView("all"); toast.success("View deleted"); }, onError: (e) => toast.error(e.message) })}
          />
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 z-10 size-4 -translate-y-1/2 text-content-subtle" />
          <Input
            className="h-9 pl-9"
            placeholder="Search ID, counterparty, asset"
            aria-label="Search leases"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <Select
          aria-label="Asset class"
          className="h-9 w-40"
          value={cls}
          onChange={(e) => setCls(e.target.value)}
        >
          <option value="">All asset classes</option>
          {ASSET_CLASSES.map(([k, c]) => (
            <option key={k} value={k}>{c}</option>
          ))}
        </Select>
        <Select
          aria-label="Status"
          className="h-9 w-36"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All statuses</option>
          {(Object.keys(LEASE_STATUS) as LeaseStatus[]).map((s) => (
            <option key={s} value={s}>
              {LEASE_STATUS[s][1]}
            </option>
          ))}
        </Select>
        <div className="ml-auto flex items-center gap-2">
          <ToggleGroup
            selected={density}
            selectAction={setDensity}
            options={[
              { value: "comfortable", label: "Comfortable" },
              { value: "compact", label: "Compact" },
            ]}
          />
          <EditColumnsButton table={table} />
          <Button
            size="sm"
            variant="secondary"
            className="w-auto"
            icon={<Download className="size-4" />}
            text="Export"
            onClick={() => fetchRegister(filter).then((r) => exportRows(r.items), (e: Error) => toast.error(e.message))}
          />
        </div>
      </div>
      {reg.isPending || reg.isError ? (
        <QueryState q={reg}>{null}</QueryState>
      ) : rows.length ? (
        <Table {...tableProps} table={table} />
      ) : (
        <EmptyState
          icon={SearchX}
          title="No leases match"
          description="Try another view, search or filter."
          className="rounded-xl border border-border-subtle py-12"
        >
          <Button
            variant="secondary"
            className="w-auto"
            text="Clear filters"
            onClick={clear}
          />
        </EmptyState>
      )}
      <p className="text-right text-sm text-content-subtle">
        Total liability (filtered){" "}
        <span className="tabular-nums font-medium text-content-emphasis">
          {money(reg.data?.totalLiability)}
        </span>
      </p>
    </div>
  );
}
