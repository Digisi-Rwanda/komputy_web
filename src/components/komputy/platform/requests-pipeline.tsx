"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Box, Inbox, Tag, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Table, useTable } from "@/components/composed/table/table";
import { EmptyState } from "@/components/composed/empty-state";
import { FilterSelect } from "@/components/composed/filter/filter-select";
import { FilterList } from "@/components/composed/filter/filter-list";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup } from "@/components/ui/toggle-group";
import { PageShell } from "@/components/komputy/shared/page-shell";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import { EntitlementSheet } from "@/components/komputy/platform/entitlement-sheet";
import { Failed, Field, STAGE_TONE, useFilterState } from "@/components/komputy/platform/shared";
import type { Lead, LeadStage as Stage } from "@/types/domain";
import { useLeads, usePatchLead, usePeople, type PLead } from "@/lib/platform/console";
import { showCode } from "@/lib/code";
import { cn } from "@/lib/utils";
import type { Tone } from "@/types/ui";

type Row = PLead;
const STAGES: [Stage, string][] = [["new", "New"], ["contacted", "Contacted"], ["negotiating", "Negotiating"], ["won", "Won"], ["lost", "Lost"]];
const label = (s: Stage) => STAGES.find((x) => x[0] === s)![1];
const TYPE_TONE = (t: Lead["type"]): Tone =>
  t === "Quote" ? "info" : t === "Waitlist" ? "neutral" : "warning";

/** PA5 requests pipeline: board or table, drawer with timeline, stage moves, Won to Activate. */
export function RequestsPipeline() {
  const q = useLeads();
  const leads = q.data ?? [];
  const AMS = (usePeople().data?.staff ?? []).map((s) => s[1]);
  const patch = usePatchLead();
  const [mode, setMode] = useState("board");
  const [sel, setSel] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const f = useFilterState();
  const filters = [
    {
      key: "type",
      icon: Tag,
      label: "Type",
      options: [...new Set(leads.map((l) => l.type))].map((t) => ({
        value: t,
        label: t,
      })),
    },
    {
      key: "service",
      icon: Box,
      label: "Service",
      options: [...new Set(leads.flatMap((l) => l.services))].map((t) => ({
        value: t,
        label: t,
      })),
    },
    {
      key: "assignee",
      icon: UserRound,
      label: "Assignee",
      options: [
        ...AMS.map((a) => ({ value: a, label: a })),
        { value: "none", label: "Unassigned" },
      ],
    },
  ];
  const get = (k: string) => f.active.find((x) => x.key === k)?.values ?? [];
  const list = leads.filter(
    (l) =>
      (!get("type").length || get("type").includes(l.type)) &&
      (!get("service").length ||
        l.services.some((s) => get("service").includes(s))) &&
      (!get("assignee").length ||
        get("assignee").includes(l.assignee ?? "none")),
  );
  const cur = leads.find((l) => l.id === sel);
  const move = (id: string, stage: Stage) =>
    patch.mutate({ id, stage }, { onSuccess: () => toast.success(`Moved to ${label(stage)}`), onError: (e) => toast.error(e.message) });
  const columns = useMemo<ColumnDef<Row>[]>(
    () => [
      {
        id: "id",
        header: "ID",
        cell: ({ row }) => (
          <span className="font-mono text-xs">
            {showCode(row.original.code ?? row.original.id)}
          </span>
        ),
      },
      {
        id: "company",
        header: "Company",
        cell: ({ row }) => (
          <span className="font-medium text-content-emphasis">
            {row.original.company}
          </span>
        ),
      },
      { id: "type", header: "Type", accessorKey: "type" },
      {
        id: "service",
        header: "Service",
        cell: ({ row }) => row.original.services.join(", "),
      },
      {
        id: "stage",
        header: "Stage",
        cell: ({ row }) => (
          <ToneBadge tone={STAGE_TONE(row.original.stage)}>
            {label(row.original.stage)}
          </ToneBadge>
        ),
      },
      {
        id: "assignee",
        header: "Assignee",
        cell: ({ row }) =>
          row.original.assignee ?? (
            <span className="text-content-muted">Unassigned</span>
          ),
      },
      {
        id: "age",
        header: "Age",
        cell: ({ row }) => (
          <span className="text-content-subtle">{row.original.age}</span>
        ),
      },
    ],
    [],
  );
  const { table, ...tableProps } = useTable<Row>({
    data: list,
    loading: q.isPending,
    error: q.error?.message,
    columns,
    getRowId: (r) => r.id,
    onRowClick: (r) => setSel(r.original.id),
    resourceName: (p) => (p ? "requests" : "request"),
    emptyState: (
      <EmptyState
        icon={Inbox}
        title="No requests match"
        description="Clear a filter to see more."
      />
    ),
  });
  const svc0 = cur?.services[0] ?? "";
  const canActivate = Boolean(
    cur?.workspace && cur.stage !== "lost" && /^(ecl|leases)$/i.test(svc0),
  );
  return (
    <PageShell
      title="Requests"
      description="Quotes, trials, capacity and waitlist requests from clients and the public site."
      breadcrumbs={[
        { name: "Platform", href: "/platform" },
        { name: "Requests" },
      ]}
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <ToggleGroup
            className="w-fit"
            selected={mode}
            selectAction={setMode}
            options={[
              { value: "board", label: "Board" },
              { value: "table", label: "Table" },
            ]}
          />
          <FilterSelect
            className="w-full sm:w-fit"
            filters={filters}
            activeFilters={f.active}
            onSelect={f.onSelect}
            onRemove={f.onRemove}
            onRemoveFilter={f.onRemoveFilter}
          />
        </div>
        <FilterList
          filters={filters}
          activeFilters={f.active}
          onSelect={f.onSelect}
          onRemove={f.onRemove}
          onRemoveFilter={f.onRemoveFilter}
          onRemoveAll={f.onRemoveAll}
        />
        {mode === "board" && q.error ? (
          <Failed error={q.error} />
        ) : mode === "board" ? (
          <div className="overflow-x-auto pb-2">
            <div className="grid min-w-[1100px] grid-cols-5 gap-3">
              {STAGES.map(([s, name]) => {
                const col = list.filter((l) => l.stage === s);
                return (
                  <section
                    key={s}
                    aria-label={name}
                    className="flex flex-col gap-2 rounded-xl border border-border-subtle bg-bg-muted p-2"
                  >
                    <h2 className="flex items-center justify-between px-1.5 py-1 text-sm font-medium text-content-emphasis">
                      {name}
                      <span className="rounded-md bg-bg-default px-1.5 text-xs tabular-nums text-content-subtle">
                        {col.length}
                      </span>
                    </h2>
                    {col.map((l) => (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => setSel(l.id)}
                        className={cn(
                          "flex w-full flex-col gap-2 rounded-lg border bg-bg-default p-3 text-left shadow-sm transition-colors",
                          sel === l.id
                            ? "border-brand-500 ring-2 ring-brand-500/20"
                            : "border-border-subtle hover:border-border-emphasis",
                        )}
                      >
                        <span className="flex items-center justify-between gap-2">
                          <ToneBadge tone={TYPE_TONE(l.type)}>
                            {l.type}
                          </ToneBadge>
                          <span className="font-mono text-xs text-content-subtle">
                            {l.age}
                          </span>
                        </span>
                        <span className="text-sm font-medium text-content-emphasis">
                          {l.company}
                        </span>
                        <span className="flex flex-wrap gap-1">
                          {l.services.map((x) => (
                            <span
                              key={x}
                              className="rounded-md bg-bg-muted px-1.5 py-0.5 text-xs text-content-default"
                            >
                              {x}
                            </span>
                          ))}
                        </span>
                        <span className="text-xs text-content-subtle">
                          {l.size} · {l.source}
                        </span>
                        <span className="flex items-center justify-between">
                          {l.assignee ? (
                            <span className="flex items-center gap-1.5 text-xs text-content-subtle">
                              <Avatar
                                identifier={l.assignee}
                                className="size-4"
                              />
                              {l.assignee}
                            </span>
                          ) : (
                            <span className="text-xs text-content-muted">
                              Unassigned
                            </span>
                          )}
                          {l.stage === "won" && (
                            <span className="text-xs font-medium text-brand-600">
                              Activate
                            </span>
                          )}
                        </span>
                      </button>
                    ))}
                    {!col.length && (
                      <p className="px-1 py-4 text-center text-xs text-content-muted">
                        Nothing here
                      </p>
                    )}
                  </section>
                );
              })}
            </div>
          </div>
        ) : (
          <Table {...tableProps} table={table} />
        )}
      </div>
      <Sheet
        open={Boolean(cur)}
        onOpenChange={(v) => {
          if (!v) {
            setSel(null);
            setNote("");
          }
        }}
      >
        {cur && (
          <>
            <div className="flex flex-col gap-1 border-b border-border-subtle p-5">
              <Sheet.Title>
                {cur.company} · {cur.type}
              </Sheet.Title>
              <Sheet.Description>
                {showCode(cur.code ?? cur.id)} ·{" "}
                <ToneBadge tone={STAGE_TONE(cur.stage)}>
                  {label(cur.stage)}
                </ToneBadge>
              </Sheet.Description>
            </div>
            <div className="flex flex-1 flex-col gap-5 p-5">
              {cur.contact && (
                <p className="text-sm text-content-default">{cur.contact}</p>
              )}
              {cur.message && (
                <blockquote className="border-l-2 border-border-emphasis pl-3 text-sm text-content-default">
                  &ldquo;{cur.message}&rdquo;
                </blockquote>
              )}
              {cur.workspace && (
                <p className="text-sm">
                  Linked workspace:{" "}
                  <Link
                    href={`/platform/workspaces/${cur.workspace}/summary`}
                    className="font-medium text-brand-600 hover:underline"
                  >
                    {cur.company.replace(/ \(.*\)/, "")}
                  </Link>
                </p>
              )}
              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-content-subtle">
                  Timeline
                </p>
                <ol className="flex flex-col gap-2 border-l border-border-subtle pl-4">
                  {[
                    `Submitted · ${cur.source} · ${cur.age} ago`,
                    ...cur.timeline,
                  ].map((t, i) => (
                    <li key={i} className="text-sm text-content-default">
                      {t}
                    </li>
                  ))}
                </ol>
              </div>
              <Field label="Add note">
                <Textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  maxLength={500}
                  rows={3}
                />
              </Field>
              <Button
                size="sm"
                variant="secondary"
                className="w-fit"
                text="Add note"
                disabled={!note.trim()}
                loading={patch.isPending}
                onClick={() =>
                  patch.mutate(
                    { id: cur.id, note: note.trim() },
                    { onSuccess: () => { setNote(""); toast.success("Note added"); }, onError: (e) => toast.error(e.message) },
                  )
                }
              />
            </div>
            <div className="flex flex-wrap justify-end gap-2 border-t border-border-subtle p-5">
              {cur.stage !== "lost" && cur.stage !== "won" && (
                <Button
                  variant="outline"
                  className="w-fit"
                  text="Mark lost"
                  onClick={() => move(cur.id, "lost")}
                />
              )}
              {(cur.stage === "new" || cur.stage === "contacted") && (
                <Button
                  variant="secondary"
                  className="w-fit"
                  text={`Move to ${cur.stage === "new" ? "Contacted" : "Negotiating"}`}
                  onClick={() =>
                    move(
                      cur.id,
                      cur.stage === "new" ? "contacted" : "negotiating",
                    )
                  }
                />
              )}
              {canActivate ? (
                <EntitlementSheet
                  kind="activate"
                  ws={cur.company}
                  wsId={cur.workspace!}
                  service={/ecl/i.test(svc0) ? "ecl" : "leases"}
                  linked={cur.id}
              nested
                  variant="primary"
                  label={
                    cur.stage === "won"
                      ? "Activate service"
                      : "Won, activate service"
                  }
                  onDone={() => cur.stage !== "won" && move(cur.id, "won")}
                />
              ) : (
                cur.stage !== "won" &&
                cur.stage !== "lost" && (
                  <Button
                    variant="primary"
                    className="w-fit"
                    text="Mark won"
                    onClick={() => move(cur.id, "won")}
                  />
                )
              )}
            </div>
          </>
        )}
      </Sheet>
    </PageShell>
  );
}
