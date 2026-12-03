"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Box,
  Building2,
  CalendarClock,
  Clock,
  Plus,
  SearchX,
} from "lucide-react";
import { toast } from "sonner";
import { Table, useTable } from "@/components/composed/table/table";
import { EmptyState } from "@/components/composed/empty-state";
import { FilterSelect } from "@/components/composed/filter/filter-select";
import { FilterList } from "@/components/composed/filter/filter-list";
import {
  ModalFooter,
  ModalHeader,
  ModalShell,
} from "@/components/blocks/modals/modal-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SearchBox } from "@/components/blocks/shared/search-box";
import { Select } from "@/components/ui/select";
import { ToggleGroup } from "@/components/ui/toggle-group";
import { PageShell } from "@/components/komputy/shared/page-shell";
import {
  Field,
  SvcBadge,
  day,
  daysUntil,
  useFilterState,
} from "@/components/komputy/platform/shared";
import type { PWorkspace } from "@/types/domain";
import { useCreateWorkspace, usePWorkspaces } from "@/lib/platform/console";
import { cn } from "@/lib/utils";

const soon = (w: PWorkspace) => Boolean(w.trialEnds && daysUntil(w.trialEnds) <= 7);
const VIEWS: Record<string, (w: PWorkspace) => boolean> = {
  all: () => true,
  trials: (w) => w.services.some((s) => s[1] === "trial"),
  paying: (w) => w.paying,
  risk: (w) =>
    w.inactiveDays > 30 ||
    w.services.some((s) => s[1] === "suspended" || s[1] === "expired") ||
    soon(w),
};
const FILTERS = [
  {
    key: "service",
    icon: Box,
    label: "Service",
    options: [
      { value: "ECL", label: "ECL" },
      { value: "Leases", label: "Leases" },
    ],
  },
  {
    key: "state",
    icon: Building2,
    label: "State",
    options: ["active", "trial", "suspended", "expired", "requested"].map(
      (s) => ({ value: s, label: s[0].toUpperCase() + s.slice(1) }),
    ),
  },
  {
    key: "ending",
    icon: CalendarClock,
    label: "Trial ending",
    options: [{ value: "7", label: "Within 7 days" }],
  },
  {
    key: "inactive",
    icon: Clock,
    label: "Inactive",
    options: [{ value: "30", label: "Over 30 days" }],
  },
];

/** PA2 workspaces list with saved views, filters and create. */
export function WorkspacesList() {
  const router = useRouter();
  const [view, setView] = useState("all");
  const [q, setQ] = useState("");
  const f = useFilterState([{ key: "ending", values: ["7"], operator: "IS" }]);
  const get = (k: string) => f.active.find((x) => x.key === k)?.values ?? [];
  const { data: workspaces = [], isPending, error } = usePWorkspaces();
  const list = workspaces.filter(
    (w) =>
      VIEWS[view](w) &&
      (w.name + w.owner + w.country).toLowerCase().includes(q.toLowerCase()) &&
      (!get("service").length ||
        w.services.some((s) => get("service").includes(s[0]))) &&
      (!get("state").length ||
        w.services.some((s) => get("state").includes(s[1]))) &&
      (!get("ending").length || soon(w)) &&
      (!get("inactive").length || w.inactiveDays > 30),
  );
  const columns = useMemo<ColumnDef<PWorkspace>[]>(
    () => [
      {
        id: "name",
        header: "Workspace",
        cell: ({ row: { original: w } }) => (
          <div className="flex min-w-0 flex-col leading-5">
            <Link
              href={`/platform/workspaces/${w.id}/summary`}
              className="truncate font-medium text-content-emphasis hover:underline"
            >
              {w.name}
            </Link>
            <span className="truncate text-xs text-content-subtle">
              {w.country} · {w.owner}
            </span>
          </div>
        ),
      },
      {
        id: "services",
        header: "Services",
        cell: ({ row }) => (
          <span className="flex flex-wrap gap-1.5">
            {row.original.services.map(([s, st]) => (
              <SvcBadge key={s} svc={s} state={st} />
            ))}
          </span>
        ),
      },
      {
        id: "trial",
        header: "Trial ends",
        cell: ({ row: { original: w } }) => (
          <span
            className={cn(
              "font-mono text-xs",
              soon(w) ? "text-content-warning" : "text-content-default",
            )}
          >
            {w.trialEnds ? day(w.trialEnds) : "None"}
          </span>
        ),
      },
      {
        id: "usage",
        header: "Usage",
        cell: ({ row }) =>
          row.original.usage.length ? (
            <span className="flex flex-col gap-1">
              {row.original.usage.map(([u, a, b]) => (
                <span
                  key={u}
                  className="flex items-center gap-2 text-xs text-content-subtle"
                >
                  <span className="h-1.5 w-16 overflow-hidden rounded-full bg-bg-emphasis">
                    <span
                      className={cn(
                        "block h-full rounded-full",
                        a / b >= 0.8 ? "bg-content-warning" : "bg-brand-500",
                      )}
                      style={{ width: `${Math.min(100, (a / b) * 100)}%` }}
                    />
                  </span>
                  {u} {a}/{b}
                </span>
              ))}
            </span>
          ) : (
            <span className="text-content-muted">None</span>
          ),
      },
      {
        id: "last",
        header: "Last activity",
        cell: ({ row: { original: w } }) => (
          <span className={w.inactiveDays > 30 ? "text-content-warning" : ""}>
            {w.last}
          </span>
        ),
      },
      {
        id: "am",
        header: "Account manager",
        cell: ({ row }) =>
          row.original.am ?? (
            <span className="text-content-muted">Unassigned</span>
          ),
      },
    ],
    [],
  );
  const { table, ...tableProps } = useTable<PWorkspace>({
    data: list,
    loading: isPending,
    error: error?.message,
    columns,
    getRowId: (r) => r.id,
    resourceName: (p) => (p ? "workspaces" : "workspace"),
    onRowClick: (r) =>
      router.push(`/platform/workspaces/${r.original.id}/summary`),
    emptyState: (
      <EmptyState
        icon={SearchX}
        title="No workspaces match"
        description="Clear a filter or switch the saved view."
      >
        <Button
          variant="secondary"
          className="h-8 w-fit"
          text="Clear filters"
          onClick={() => {
            f.onRemoveAll();
            setQ("");
          }}
        />
      </EmptyState>
    ),
  });
  return (
    <PageShell
      title="Workspaces"
      description="Every client workspace, its services and usage."
      breadcrumbs={[
        { name: "Platform", href: "/platform" },
        { name: "Workspaces" },
      ]}
      actions={
        <CreateWorkspace
          onCreate={(id) => router.push(`/platform/workspaces/${id}/services`)}
        />
      }
    >
      <div className="flex flex-col gap-3">
        <ToggleGroup
          options={[
            { value: "all", label: "All" },
            { value: "trials", label: "Trials" },
            { value: "paying", label: "Paying" },
            { value: "risk", label: "At risk" },
          ]}
          selected={view}
          selectAction={setView}
          className="w-fit"
        />
        <div className="flex flex-wrap items-center gap-2">
          <SearchBox className="w-full sm:w-64" aria-label="Search workspaces" placeholder="Search workspaces" value={q} onValueChange={setQ} shortcut={null} />
          <FilterSelect
            className="w-full sm:w-fit"
            filters={FILTERS}
            activeFilters={f.active}
            onSelect={f.onSelect}
            onRemove={f.onRemove}
            onRemoveFilter={f.onRemoveFilter}
          />
        </div>
        <FilterList
          filters={FILTERS}
          activeFilters={f.active}
          onSelect={f.onSelect}
          onRemove={f.onRemove}
          onRemoveFilter={f.onRemoveFilter}
          onRemoveAll={f.onRemoveAll}
        />
        <Table {...tableProps} table={table} />
        <p className="text-xs text-content-subtle">
          Showing {list.length} of {workspaces.length}
        </p>
      </div>
    </PageShell>
  );
}

function CreateWorkspace({ onCreate }: { onCreate: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(""),
    [email, setEmail] = useState(""),
    [country, setCountry] = useState("Rwanda");
  const create = useCreateWorkspace();
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const ok = name.trim().length >= 2 && emailOk;
  return (
    <>
      <Button
        variant="primary"
        className="w-fit"
        icon={<Plus className="size-4" />}
        text="Create workspace"
        onClick={() => setOpen(true)}
      />
      <ModalShell open={open} onOpenChange={setOpen}>
        <ModalHeader
          title="Create workspace"
          description="The owner gets an invite email. No services are enabled until you grant a trial or activate one."
        />
        <div className="flex flex-col gap-4 px-4 py-6 sm:px-6">
          <Field label="Workspace name">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={80}
              placeholder="Bank of Kigali"
            />
          </Field>
          <Field label="Owner email">
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={
                email.length > 3 && !emailOk ? "Enter a valid email" : undefined
              }
              placeholder="owner@bank.rw"
            />
          </Field>
          <Field label="Country">
            <Select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
            >
              {["Rwanda", "Kenya", "Uganda", "Tanzania", "Ghana"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          </Field>
        </div>
        <ModalFooter>
          <Button
            variant="secondary"
            className="h-8 w-fit px-3"
            text="Cancel"
            onClick={() => setOpen(false)}
          />
          <Button
            variant="primary"
            className="h-8 w-fit px-3"
            text="Create workspace"
            disabled={!ok}
            loading={create.isPending}
            disabledTooltip={
              ok ? undefined : "Name and a valid owner email are required"
            }
            onClick={() =>
              create.mutate(
                { name: name.trim(), ownerEmail: email, country, services: [] },
                {
                  onSuccess: ({ id }) => {
                    toast.success(`${name.trim()} created · invite sent to ${email}`, { description: "Grant a trial or activate a service next." });
                    setOpen(false);
                    setName("");
                    setEmail("");
                    onCreate(id);
                  },
                  onError: (e) => toast.error(e.message),
                },
              )
            }
          />
        </ModalFooter>
      </ModalShell>
    </>
  );
}
