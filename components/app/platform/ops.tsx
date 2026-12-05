"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@/components/app/platform/kit";
import { Download, History, ScrollText } from "lucide-react";
import { toast } from "@/components/app/platform/kit";
import { Table, useTable } from "@/components/app/platform/kit";
import { EmptyState } from "@/components/app/platform/kit";
import { FilterSelect } from "@/components/app/platform/kit";
import { FilterList } from "@/components/app/platform/kit";
import { ConfirmModal } from "@/components/app/platform/kit";
import { Button } from "@/components/app/platform/kit";
import { Sheet } from "@/components/app/platform/kit";
import { PageShell } from "@/components/app/platform/kit";
import { ToneBadge } from "@/components/app/platform/kit";
import {
  Empty,
  Failed,
  Loading,
  Panel,
  day,
  useFilterState,
} from "@/components/app/platform/shared";
import { download } from "@/components/app/platform/kit";
import { useStepUp } from "@/lib/auth/step-up";
import { auditCsvUrl, useAudit, useEngines, useHealth, usePromote, type AuditRow, type Engines as EnginesData } from "@/lib/platform/console";
import { cn } from "@/lib/cn";
import { MiniAreaChart } from "@/components/app/platform/kit";

export const HealthDot = ({ ok }: { ok: boolean }) => (
  <span className="relative flex size-2">
    {ok && (
      <span className="absolute inline-flex size-full animate-ping  bg-s1-ink opacity-60" />
    )}
    <span
      className={cn(
        "relative inline-flex size-2 ",
        ok ? "bg-s1-ink" : "bg-bad",
      )}
    />
  </span>
);

type Engine = EnginesData["versions"][number];

/** PA8.1 engine versions with release notes and promote to default (step-up). */
export function Engines() {
  const eng = useEngines();
  const rows = eng.data?.versions ?? [];
  const doPromote = usePromote();
  const stepUp = { run: useStepUp() };
  const [notes, setNotes] = useState<Engine | null>(null);
  const [promote, setPromote] = useState<Engine | null>(null);
  const columns = useMemo<ColumnDef<Engine>[]>(
    () => [
      {
        id: "version",
        header: "Version",
        cell: ({ row }) => (
          <span className="font-mono text-ink">
            {row.original.svc === "Leases"
              ? row.original.v
              : `ecl@${row.original.v}`}
          </span>
        ),
      },
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => (
          <ToneBadge
            tone={
              row.original.status === "Default"
                ? "positive"
                : row.original.status === "Candidate"
                  ? "info"
                  : "neutral"
            }
          >
            {row.original.status}
          </ToneBadge>
        ),
      },
      {
        id: "released",
        header: "Released",
        cell: ({ row }) => (
          <span className="text-subtle">{row.original.released}</span>
        ),
      },
      {
        id: "ws",
        header: "Workspaces pinned",
        cell: ({ row }) => (
          <span className="tabular-nums">{row.original.ws}</span>
        ),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <span className="flex justify-end gap-2">
            <Button
              size="sm"
              variant="outline"
              className="w-fit"
              text="Release notes"
              onClick={() => setNotes(row.original)}
            />
            {row.original.status !== "Default" && (
              <Button
                size="sm"
                variant="secondary"
                className="w-fit"
                text="Promote"
                onClick={() => setPromote(row.original)}
              />
            )}
          </span>
        ),
      },
    ],
    [],
  );
  const { table, ...tableProps } = useTable<Engine>({
    data: rows,
    loading: eng.isPending,
    error: eng.error?.message,
    columns,
    getRowId: (r) => r.id,
    resourceName: (p) => (p ? "versions" : "version"),
    emptyState: (
      <EmptyState icon={History} title="No engine versions registered" />
    ),
  });
  const current =
    promote &&
    rows.find((r) => r.svc === promote.svc && r.status === "Default");
  return (
    <PageShell
      title="Engines"
      description="Calculation engine versions. Promoting changes the default for new runs."
      breadcrumbs={[
        { name: "Platform", href: "/platform" },
        { name: "Engines" },
      ]}
    >
      <Table {...tableProps} table={table} />
      <ConfirmModal
        open={Boolean(promote)}
        onOpenChange={(o) => !o && setPromote(null)}
        title={promote ? `Promote ${promote.v} to default?` : ""}
        description={`New runs use it from now on. Workspaces pinned to ${current?.v ?? "older versions"} won't change.`}
        confirmText="Promote"
        onConfirm={() => {
          if (!promote) return;
          const e = promote;
          setPromote(null);
          stepUp.run((token) =>
            doPromote.mutateAsync({ service: e.service, version: e.v, token }).then(
              () => toast.success(`${e.v} is now the default`),
              (err: Error) => toast.error(err.message),
            ),
          );
        }}
      />
      <Sheet open={Boolean(notes)} onOpenChange={(v) => !v && setNotes(null)}>
        <div className="flex flex-col gap-1 border-b border-line p-5">
          <Sheet.Title>{notes ? `Engine ${notes.v}` : ""}</Sheet.Title>
          <Sheet.Description>
            {notes ? `Released ${notes.released}` : ""}
          </Sheet.Description>
        </div>
        <ul className="flex flex-col gap-2 p-5">
          {notes?.notes.length ? (
            notes.notes.map((n) => (
              <li key={n} className="flex gap-2 text-sm text-body">
                <span className="mt-2 size-1 shrink-0  bg-content-subtle" />
                {n}
              </li>
            ))
          ) : (
            <li className="text-sm text-subtle">No notes.</li>
          )}
        </ul>
      </Sheet>
    </PageShell>
  );
}

/** PA8.2 live probes, hourly API latency (last 24 h) and incidents tracked from the probes. */
export function Health() {
  const h = useHealth();
  const health = h.data?.rows ?? [];
  const checked = h.dataUpdatedAt ? new Date(h.dataUpdatedAt) : null;
  return (
    <PageShell
      title="Health"
      description="Live status of the platform, probed from the web server."
      breadcrumbs={[
        { name: "Platform", href: "/platform" },
        { name: "Health" },
      ]}
      actions={
        <Button
          variant="secondary"
          className="w-fit"
          text="Recheck"
          loading={h.isFetching}
          onClick={() =>
            h.refetch().then((r) => (r.error ? toast.error(r.error.message) : toast.success("All probes rechecked")))
          }
        />
      }
    >
      {h.isPending && <Loading className="h-32" />}
      {h.error && <Failed error={h.error} />}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {health.map(([n, v, t]) => (
          <div
            key={n}
            className="flex flex-col gap-2 rounded-[20px] bg-white border border-line-2 border border-line-2 border border-line-2 p-4"
          >
            <span className="flex items-center justify-between gap-2 text-sm text-subtle">
              {n}
              <ToneBadge tone={t === "positive" ? "positive" : "negative"}>
                {t === "positive" ? "Healthy" : "Down"}
              </ToneBadge>
            </span>
            <span className="flex items-center gap-2 text-lg font-semibold text-ink">
              <HealthDot ok={t === "positive"} />
              {v}
            </span>
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {(["p50", "p95"] as const).map((k) => {
          // API returns the last 24 hours oldest first.
          const pts = (h.data?.latency ?? []).map((x, i, a) => ({ date: new Date(Date.now() - (a.length - 1 - i) * 36e5), value: x[k] })).filter((x): x is { date: Date; value: number } => x.value != null);
          return (
            <Panel key={k} title={`API latency ${k}`} action={pts.length ? <span className="text-xs text-subtle">{pts.at(-1)!.value} ms this hour</span> : undefined}>
              {pts.length ? (
                <div className="h-28 text-blue">
                  <MiniAreaChart data={pts} showEndDot />
                </div>
              ) : <Empty>No latency data yet.</Empty>}
            </Panel>
          );
        })}
      </div>
      <p className="text-xs text-subtle">
        {checked ? `Checked ${checked.toLocaleTimeString("en-GB")}` : "Checking"} · press Recheck to probe
        again.
      </p>
      <Panel title="Recent incidents">
        {h.data?.incidents.length ? (
          <ul className="flex flex-col divide-y divide-line text-sm">
            {h.data.incidents.map(([at, what, st], i) => (
              <li key={i} className="flex items-center gap-3 py-2">
                <span className="w-28 shrink-0 text-subtle tabular-nums">{at}</span>
                <span className="min-w-0 flex-1 text-body">{what}</span>
                <ToneBadge tone={st === "Resolved" ? "positive" : "negative"}>{st}</ToneBadge>
              </li>
            ))}
          </ul>
        ) : <Empty>No incidents recorded.</Empty>}
      </Panel>
    </PageShell>
  );
}

/** PA8.3 platform audit (staff actions only) with CSV export. */
export function PlatformAudit() {
  const f = useFilterState();
  const a = useAudit({});
  const audit = a.data?.rows ?? [];
  const list = audit.filter(
    (a) => f.has("actor", a.actor) && f.has("ws", a.ws),
  );
  const filters = [
    {
      key: "actor",
      icon: ScrollText,
      label: "Staff",
      options: [...new Set(audit.map((a) => a.actor))].map((v) => ({
        value: v,
        label: v,
      })),
    },
    {
      key: "ws",
      icon: ScrollText,
      label: "Workspace",
      options: [...new Set(audit.map((a) => a.ws))].map((v) => ({
        value: v,
        label: v,
      })),
    },
  ];
  const columns = useMemo<ColumnDef<AuditRow>[]>(
    () => [
      {
        id: "at",
        header: "When",
        cell: ({ row }) => (
          <span className="font-mono text-xs text-subtle">
            {day(row.original.at)}
          </span>
        ),
      },
      {
        id: "actor",
        header: "Staff",
        cell: ({ row }) => (
          <span className="font-medium text-ink">
            {row.original.actor}
          </span>
        ),
      },
      {
        id: "action",
        header: "Action",
        cell: ({ row }) => (
          <span>
            {row.original.action}
            {row.original.detail && ` · ${row.original.detail}`}
          </span>
        ),
      },
      { id: "ws", header: "Workspace", accessorKey: "ws" },
      {
        id: "reason",
        header: "Reason",
        cell: ({ row }) => (
          <span className="text-subtle">
            {row.original.reason && `"${row.original.reason}"`}
          </span>
        ),
      },
    ],
    [],
  );
  const { table, ...tableProps } = useTable<AuditRow>({
    data: list,
    loading: a.isPending,
    error: a.error?.message,
    columns,
    getRowId: (r) => r.id,
    resourceName: (p) => (p ? "actions" : "action"),
    emptyState: <EmptyState icon={ScrollText} title="No staff actions yet" />,
  });
  return (
    <PageShell
      title="Platform audit"
      description="Every action our staff take on client workspaces."
      breadcrumbs={[
        { name: "Platform", href: "/platform" },
        { name: "Platform audit" },
      ]}
      actions={
        <Button
          variant="secondary"
          className="w-fit"
          icon={<Download className="size-4" />}
          text="Export CSV"
          onClick={() =>
            // Server CSV covers every row, not only the loaded page; staff/workspace filters are client-side names, so not sent.
            fetch(auditCsvUrl({}), { credentials: "include" })
              .then((r) => (r.ok ? r.text() : Promise.reject(new Error(`Export failed (${r.status})`))))
              .then((t) => download(`platform-audit-${new Date().toISOString().slice(0, 10)}.csv`, t))
              .catch((e: Error) => toast.error(e.message))
          }
        />
      }
    >
      <div className="flex flex-col gap-3">
        <FilterSelect
          className="w-full sm:w-fit"
          filters={filters}
          activeFilters={f.active}
          onSelect={f.onSelect}
          onRemove={f.onRemove}
          onRemoveFilter={f.onRemoveFilter}
        />
        <FilterList
          filters={filters}
          activeFilters={f.active}
          onSelect={f.onSelect}
          onRemove={f.onRemove}
          onRemoveFilter={f.onRemoveFilter}
          onRemoveAll={f.onRemoveAll}
        />
        <Table {...tableProps} table={table} />
      </div>
    </PageShell>
  );
}
