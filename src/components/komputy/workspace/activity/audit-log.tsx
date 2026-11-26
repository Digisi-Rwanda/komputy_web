"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  CalendarDays,
  Download,
  ScrollText,
  Search,
  SearchX,
} from "lucide-react";
import { Table, useTable } from "@/components/composed/table/table";
import { EmptyState } from "@/components/composed/empty-state";
import { TimestampTooltip } from "@/components/composed/timestamp-tooltip";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { download, toCsv } from "@/lib/csv";
import { cn } from "@/lib/utils";
import type { AuditEvent } from "@/lib/workspace/types";

export type AuditRow = AuditEvent;
const ts = (iso: string) =>
  new Date(iso)
    .toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZone: "UTC",
    })
    .replace(",", "");
type Key = "actor" | "service" | "action";
const FILTERS: [Key, string][] = [
  ["actor", "Person"],
  ["service", "Service"],
  ["action", "Action"],
];

/** Workspace audit log (CA8) and activity feed: filter, search, row detail with before/after, CSV export. */
export function AuditLog({
  events,
  initialQuery = "",
  loading,
  error,
  more,
  total,
}: {
  events: AuditRow[];
  initialQuery?: string;
  loading?: boolean;
  error?: string;
  more?: () => void;
  total?: number;
}) {
  const [q, setQ] = useState(initialQuery);
  const [f, setF] = useState<Partial<Record<Key, string>>>({});
  const [open, setOpen] = useState<string | null>(null);
  const list = useMemo(
    () =>
      events.filter(
        (e) =>
          (e.actor + e.action + e.object)
            .toLowerCase()
            .includes(q.toLowerCase()) &&
          FILTERS.every(([k]) => !f[k] || e[k] === f[k]),
      ),
    [events, q, f],
  );
  const filtered = Boolean(q || Object.values(f).some(Boolean));
  const sel = list.find((e) => e.id === open);

  const columns = useMemo<ColumnDef<AuditRow>[]>(
    () => [
      {
        id: "at",
        header: "Timestamp · UTC",
        cell: ({ row }) => (
          <TimestampTooltip timestamp={row.original.at}>
            <span className="text-content-default font-mono text-xs">
              {ts(row.original.at)}
            </span>
          </TimestampTooltip>
        ),
      },
      {
        id: "actor",
        header: "Actor",
        cell: ({ row }) => (
          <span className="flex items-center gap-2">
            <Avatar identifier={row.original.actor} className="size-5" />
            <span className="text-content-emphasis">{row.original.actor}</span>
            {row.original.staff && <Badge variant="violet">STAFF</Badge>}
          </span>
        ),
      },
      { id: "action", header: "Action", accessorKey: "action" },
      {
        id: "object",
        header: "Object",
        cell: ({ row }) => (
          <span className="bg-bg-muted text-content-emphasis rounded-md px-1.5 py-0.5 font-mono text-xs">
            {row.original.object}
          </span>
        ),
      },
      {
        id: "service",
        header: "Service",
        cell: ({ row }) => (
          <span className="text-content-subtle">{row.original.service}</span>
        ),
      },
      {
        id: "ip",
        header: "IP",
        cell: ({ row }) => (
          <span className="text-content-muted font-mono text-xs">
            {row.original.ip ?? "None"}
          </span>
        ),
      },
    ],
    [],
  );

  const { table, ...tableProps } = useTable<AuditRow>({
    data: list,
    columns,
    getRowId: (r) => r.id,
    loading,
    error,
    resourceName: (p) => (p ? "events" : "event"),
    onRowClick: (row) =>
      setOpen(open === row.original.id ? null : row.original.id),
    rowProps: (row) => ({
      className: cn(
        "cursor-pointer",
        row.original.id === open && "bg-brand-50/60",
      ),
    }),
    emptyState: filtered ? (
      <EmptyState
        icon={SearchX}
        title="No events match"
        description="Try a wider date range or clear the filters."
      >
        <Button
          variant="secondary"
          className="h-8 w-fit"
          text="Clear filters"
          onClick={() => {
            setQ("");
            setF({});
          }}
        />
      </EmptyState>
    ) : (
      <EmptyState
        icon={ScrollText}
        title="No activity yet"
        description="Events appear here as your team works."
      />
    ),
  });

  const detail = sel && {
    request_id: sel.requestId,
    action: sel.action,
    object: sel.object,
    ...(sel.before != null && { before: sel.before }),
    ...(sel.after != null && { after: sel.after }),
    user_agent: sel.userAgent,
    ip: sel.ip && `${sel.ip} (hashed)`,
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="border-border-subtle text-content-default inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm">
          <CalendarDays className="size-4" aria-hidden />1 Oct to 11 Nov 2026
        </span>
        {FILTERS.map(([k, label]) => (
          <Select
            key={k}
            aria-label={`Filter by ${label.toLowerCase()}`}
            value={f[k] ?? ""}
            onChange={(e) =>
              setF((x) => ({ ...x, [k]: e.target.value || undefined }))
            }
            className="h-9 w-40"
          >
            <option value="">{label}: all</option>
            {[...new Set(events.map((e) => e[k]))].map((v) => (
              <option key={v} value={v}>
                {v} ({events.filter((e) => e[k] === v).length})
              </option>
            ))}
          </Select>
        ))}
        <label className="relative w-full sm:w-56">
          <span className="sr-only">Search audit log</span>
          <Search
            className="text-content-subtle pointer-events-none absolute left-3 top-1/2 z-10 size-4 -translate-y-1/2"
            aria-hidden
          />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search"
            className="h-9 pl-9"
          />
        </label>
        <Button
          variant="secondary"
          className="h-9 w-fit sm:ml-auto"
          icon={<Download className="size-4" />}
          text="Export CSV"
          onClick={() =>
            download(
              `audit-log-${new Date().toISOString().slice(0, 10)}.csv`,
              toCsv([
                ["Timestamp (UTC)", "Actor", "Action", "Object", "Service"],
                ...list.map((e) => [
                  e.at,
                  e.actor,
                  e.action,
                  e.object,
                  e.service,
                ]),
              ]),
            )
          }
        />
      </div>
      <Table {...tableProps} table={table} />
      {detail && (
        <div className="border-border-subtle bg-bg-default rounded-xl border">
          <p className="border-border-subtle text-content-emphasis border-b px-4 py-2.5 text-sm font-medium">
            Event details · {detail.action}
          </p>
          <pre className="bg-bg-muted text-content-default overflow-x-auto rounded-b-xl p-4 font-mono text-xs leading-relaxed">
            {JSON.stringify(detail, null, 2)}
          </pre>
        </div>
      )}
      <p className="text-content-subtle text-xs">
        Showing {list.length}{total != null && !filtered ? ` of ${total}` : ""} events · Retained for 7 years · Click a
        row for details{more && <> · <button type="button" className="text-content-emphasis underline-offset-2 hover:underline" onClick={more}>Load more</button></>}
      </p>
    </div>
  );
}
