"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@/components/app/platform/kit";
import { toast } from "@/components/app/platform/kit";
import { Table, useTable } from "@/components/app/platform/kit";
import { Avatar } from "@/components/app/platform/kit";
import { Select } from "@/components/app/platform/kit";
import { ToggleGroup } from "@/components/app/platform/kit";
import { PageShell } from "@/components/app/platform/kit";
import { ToneBadge } from "@/components/app/platform/kit";
import { ReasonModal, RowMenu } from "@/components/app/platform/shared";
import { useSession } from "@/lib/auth/session";
import { useStepUp } from "@/lib/auth/step-up";
import { usePeople, useResetMfa, useSetUserActive, useStaffRole, type Person, type StaffRole } from "@/lib/platform/console";
import { cn } from "@/lib/cn";

const STAFF_ROLES = [["admin", "Platform admin"], ["sales", "Sales (can propose, not activate)"], ["support", "Support (view only)"]];
type Pending = { kind: "disable" | "enable" | "mfa"; person: Person };

/** PA7 global people directory and staff roles. Every change needs a logged reason. */
export function PlatformUsers() {
  const [seg, setSeg] = useState("all");
  const q = usePeople();
  const people = q.data?.people ?? [];
  const staff = q.data?.staff ?? [];
  const { user, staff: myRole } = useSession();
  const isAdmin = myRole === "admin";
  const setActive = useSetUserActive();
  const resetMfa = useResetMfa();
  const setRole = useStaffRole();
  const stepUp = { run: useStepUp() };
  const [pending, setPending] = useState<Pending | null>(null);
  const columns = useMemo<ColumnDef<Person>[]>(
    () => [
      {
        id: "person",
        header: "Person",
        cell: ({ row: { original: p } }) => (
          <span className="flex items-center gap-3">
            <Avatar identifier={p.email} className="size-7" />
            <span className="flex min-w-0 flex-col leading-5">
              <span className="truncate font-medium text-ink">
                {p.name}
              </span>
              <span className="truncate text-xs text-subtle">
                {p.email}
              </span>
            </span>
          </span>
        ),
      },
      {
        id: "ws",
        header: "Workspaces",
        cell: ({ row }) => (
          <span className="flex flex-wrap gap-1">
            {row.original.ws.length ? (
              row.original.ws.map((w) => (
                <span
                  key={w}
                  className=" bg-fill px-2 py-0.5 text-xs text-body"
                >
                  {w}
                </span>
              ))
            ) : (
              <span className="text-subtle">None</span>
            )}
          </span>
        ),
      },
      {
        id: "mfa",
        header: "MFA",
        cell: ({ row }) =>
          row.original.mfa ? "On" : <ToneBadge tone="warning">Off</ToneBadge>,
      },
      {
        id: "last",
        header: "Last login",
        cell: ({ row }) => (
          <span className="text-subtle">{row.original.last}</span>
        ),
      },
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => (
          <ToneBadge
            tone={row.original.status === "active" ? "positive" : "neutral"}
          >
            {row.original.status === "active" ? "Active" : "Disabled"}
          </ToneBadge>
        ),
      },
      {
        id: "menu",
        header: "",
        cell: ({ row: { original: p } }) => (
          <span className="flex justify-end">
            <RowMenu
              label={`Actions for ${p.name}`}
              items={[
                {
                  label: "Reset MFA",
                  disabled: !p.mfa,
                  onSelect: () => setPending({ kind: "mfa", person: p }),
                },
                {
                  label:
                    p.status === "active"
                      ? "Disable person globally"
                      : "Enable person",
                  danger: p.status === "active",
                  onSelect: () =>
                    setPending({
                      kind: p.status === "active" ? "disable" : "enable",
                      person: p,
                    }),
                },
              ]}
            />
          </span>
        ),
      },
    ],
    [],
  );
  const { table, ...tableProps } = useTable<Person>({
    data: people,
    loading: q.isPending,
    error: q.error?.message,
    columns,
    getRowId: (r) => r.id,
    resourceName: (p) => (p ? "people" : "person"),
    rowProps: (row) => ({
      className: cn(row.original.status === "disabled" && "opacity-60"),
    }),
  });
  const k = pending?.kind,
    n = pending?.person.name;
  return (
    <PageShell
      title="Users"
      description="Everyone with a Komputy login, and our own staff."
      breadcrumbs={[{ name: "Platform", href: "/platform" }, { name: "Users" }]}
    >
      <ToggleGroup
        className="w-fit"
        selected={seg}
        selectAction={setSeg}
        options={[
          {
            value: "all",
            label: "All people",
            badge: (
              <span className="text-xs text-subtle">
                {people.length}
              </span>
            ),
          },
          {
            value: "staff",
            label: "Staff",
            badge: (
              <span className="text-xs text-subtle">
                {staff.length}
              </span>
            ),
          },
        ]}
      />
      {seg === "all" ? (
        <Table {...tableProps} table={table} />
      ) : (
        <ul className="divide-y divide-line rounded-[20px] bg-white border border-line-2 border border-line-2 border border-line-2">
          {staff.map(([id, name, email, role]) => (
            <li
              key={email}
              className="flex flex-wrap items-center gap-3 px-4 py-3"
            >
              <Avatar identifier={email} className="size-7" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-ink">
                  {name}
                  {id === user.id && (
                    <span className="ml-2 text-xs font-normal text-subtle">
                      You
                    </span>
                  )}
                </span>
                <span className="block text-xs text-subtle">
                  {email}
                </span>
              </span>
              <Select
                aria-label={`Role for ${name}`}
                value={role}
                disabled={id === user.id || !isAdmin || setRole.isPending}
                className="w-72"
                onChange={(e) => {
                  const label = e.target.selectedOptions[0].text;
                  setRole.mutate(
                    { id, role: e.target.value as StaffRole },
                    { onSuccess: () => toast.success(`${name}: ${label}`), onError: (err) => toast.error(err.message) },
                  );
                }}
              >
                {STAFF_ROLES.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </Select>
            </li>
          ))}
          <li className="px-4 py-3 text-xs text-subtle">
            You can&apos;t change your own role. Sales can propose activations;
            only platform admins activate.
          </li>
        </ul>
      )}
      <ReasonModal
        open={pending !== null}
        onOpenChange={(o) => !o && setPending(null)}
        min={k === "mfa" ? 10 : 3}
        danger={k !== "enable"}
        title={
          k === "mfa"
            ? `Reset MFA for ${n}?`
            : k === "disable"
              ? `Disable ${n} everywhere?`
              : `Enable ${n}?`
        }
        description={
          k === "mfa"
            ? "They set up a new authenticator at next sign in. Their sessions end now."
            : k === "disable"
              ? "They're signed out of every workspace and can't sign in until enabled."
              : "They can sign in again."
        }
        label={
          k === "mfa"
            ? "How you verified the person (required, logged)"
            : "Reason (required, logged)"
        }
        confirmText={
          k === "mfa" ? "Reset MFA" : k === "disable" ? "Disable" : "Enable"
        }
        onConfirm={(reason) => {
          if (!pending) return;
          const id = pending.person.id;
          const done = {
            onSuccess: () => toast.success(k === "mfa" ? `MFA reset for ${n} · logged` : k === "enable" ? `${n} enabled` : `${n} disabled in all workspaces`),
            onError: (e: Error) => toast.error(e.message),
          };
          if (k === "mfa") stepUp.run((token) => resetMfa.mutateAsync({ id, note: reason, token }).then(done.onSuccess, done.onError));
          else setActive.mutate({ id, active: k === "enable", reason }, done);
        }}
      />
    </PageShell>
  );
}
