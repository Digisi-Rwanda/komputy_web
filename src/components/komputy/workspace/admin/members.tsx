"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import {
  Check,
  Lock,
  MoreHorizontal,
  Search,
  SearchX,
  UserPlus,
} from "lucide-react";
import { Table, useTable } from "@/components/composed/table/table";
import { EmptyState } from "@/components/composed/empty-state";
import { ConfirmModal } from "@/components/blocks/modals/confirm-modal";
import {
  InviteMembersModal,
  type Invite,
} from "@/components/blocks/modals/invite-members-modal";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MenuItem } from "@/components/ui/menu-item";
import { Popover } from "@/components/ui/popover";
import { Select } from "@/components/ui/select";
import { Tooltip } from "@/components/ui/tooltip";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { qk } from "@/lib/query/keys";
import { useWorkspaceSecurity } from "@/lib/workspace/workspace";
import { useInviteMembers, useRemindMfa, useRemoveMember, useResendInvite, useRevokeInvite, useSetMemberStatus, useSetServiceRole, useSetWorkspaceRole } from "@/lib/workspace/members";
import { cn } from "@/lib/utils";
import type { EclRole, LeasesRole, Member } from "@/types/domain";

export const ECL_ROLES: [EclRole, string][] = [
  ["none", "No access"],
  ["viewer", "Viewer: read results and reports"],
  ["analyst", "Analyst: prepare runs and upload data"],
  ["reviewer", "Reviewer: approve and sign off runs"],
];
export const LEASE_ROLES: [LeasesRole, string][] = [
  ["none", "No access"],
  ["viewer", "Viewer: read only"],
  ["preparer", "Preparer: create and edit leases"],
  ["reviewer", "Reviewer: approve leases and close"],
  ["poster", "Poster: mark journals as posted"],
];
const label = (r: string) =>
  r === "none" ? "No access" : r[0].toUpperCase() + r.slice(1);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const link = "text-content-emphasis underline-offset-2 hover:underline";

function RoleCell({
  m,
  svc,
  onChange,
}: {
  m: Member;
  svc: "ecl" | "leases";
  onChange: (v: string) => void;
}) {
  const v = m[svc];
  const select = (
    <Select
      aria-label={`${svc === "ecl" ? "ECL" : "Leases"} role for ${m.name}`}
      value={v}
      disabled={m.status === "disabled"}
      onClick={(e) => e.stopPropagation()}
      onChange={(e) => onChange(e.target.value)}
      className={cn(
        "h-8 w-36 border-transparent bg-transparent hover:border-border-subtle",
        v === "none" && "text-content-muted",
      )}
    >
      {(svc === "ecl" ? ECL_ROLES : LEASE_ROLES).map(([k, d]) => (
        <option key={k} value={k}>
          {k === v ? label(k) : d}
        </option>
      ))}
    </Select>
  );
  return v === "reviewer" ? (
    <Tooltip content="Can't approve their own submissions">
      <div>{select}</div>
    </Tooltip>
  ) : (
    select
  );
}

function RowMenu({
  m,
  admins,
  onPatch,
  onRemove,
}: {
  m: Member;
  admins: number;
  onPatch: (p: Partial<Member>, msg: string) => void;
  onRemove: () => void;
}) {
  const remind = useRemindMfa();
  const [open, setOpen] = useState(false);
  const act = (f: () => void) => () => {
    setOpen(false);
    f();
  };
  const lastAdmin = m.workspaceRole === "admin" && admins <= 1;
  return (
    <Popover
      openPopover={open}
      setOpenPopover={setOpen}
      align="end"
      content={
        <div className="grid w-full gap-0.5 p-1.5 sm:w-56">
          <MenuItem
            as="button"
            className="justify-start"
            disabled={m.status !== "active" || lastAdmin}
            onClick={act(() =>
              onPatch(
                {
                  workspaceRole:
                    m.workspaceRole === "admin" ? "member" : "admin",
                },
                `${m.name} is now ${m.workspaceRole === "admin" ? "a member" : "an administrator"}`,
              ),
            )}
          >
            {m.workspaceRole === "admin" ? "Make member" : "Make administrator"}
          </MenuItem>
          <MenuItem
            as="button"
            className="justify-start"
            disabled={m.mfa || m.status !== "active"}
            onClick={act(() => remind.mutate([m.id], { onSuccess: () => toast.success(`Reminder sent to ${m.name}`), onError: (e) => toast.error(e.message) }))}
          >
            Remind to set up MFA
          </MenuItem>
          <MenuItem
            as="button"
            className="justify-start"
            disabled={m.status === "invited"}
            onClick={act(() =>
              onPatch(
                { status: m.status === "disabled" ? "active" : "disabled" },
                m.status === "disabled"
                  ? `${m.name} enabled`
                  : `${m.name} disabled · signed out of this workspace`,
              ),
            )}
          >
            {m.status === "disabled" ? "Enable member" : "Disable member"}
          </MenuItem>
          <div className="bg-border-subtle my-1 h-px" />
          <MenuItem
            as="button"
            variant="danger"
            className="justify-start"
            disabled={m.status === "invited" || lastAdmin}
            onClick={act(onRemove)}
          >
            Remove from workspace
          </MenuItem>
        </div>
      }
    >
      <button
        type="button"
        aria-label={`Actions for ${m.name}`}
        onClick={(e) => e.stopPropagation()}
        className="text-content-subtle hover:bg-bg-subtle focus-visible:ring-border-emphasis inline-flex size-8 items-center justify-center rounded-lg outline-none focus-visible:ring-2"
      >
        <MoreHorizontal className="size-4" />
      </button>
    </Popover>
  );
}

/** CA2 members with per-service roles + CA3 invite. Owner can't be removed; at least one admin stays. */
export function Members({
  defaultQuery = "",
  defaultInvite = false,
}: {
  defaultQuery?: string;
  defaultInvite?: boolean;
}) {
  // Same cache as useSession().members; read here for loading/error state.
  const mq = useQuery({ queryKey: qk.members, queryFn: () => api.get<Member[]>("/api/members") });
  const rows = mq.data ?? [];
  const domains = useWorkspaceSecurity().data?.policy.domains ?? [];
  const DOMAIN = domains.join(", @");
  const svcRole = useSetServiceRole(), wsRole = useSetWorkspaceRole(), status = useSetMemberStatus(), remove = useRemoveMember();
  const inviteM = useInviteMembers(), resend = useResendInvite(), revoke = useRevokeInvite();
  const ok = (msg: string) => ({ onSuccess: () => toast.success(msg), onError: (e: Error) => toast.error(e.message) });
  const [q, setQ] = useState(defaultQuery);
  const [f, setF] = useState({ role: "", service: "", mfa: "" });
  const [fresh, setFresh] = useState<string[]>([]);
  const [invite, setInvite] = useState(defaultInvite);
  const [removing, setRemoving] = useState<Member | null>(null);
  const patch = (id: string, p: Partial<Member>, msg: string) => {
    if (p.ecl) svcRole.mutate({ id, service: "ecl", role: p.ecl }, ok(msg));
    else if (p.leases) svcRole.mutate({ id, service: "leases", role: p.leases }, ok(msg));
    else if (p.workspaceRole) wsRole.mutate({ id, role: p.workspaceRole as "admin" | "member" }, ok(msg));
    else if (p.status) status.mutate({ id, status: p.status as "active" | "disabled" }, ok(msg));
  };
  const admins = rows.filter(
    (m) => m.workspaceRole !== "member" && m.status === "active",
  ).length;
  const list = rows.filter(
    (m) =>
      (m.name + m.email).toLowerCase().includes(q.toLowerCase()) &&
      (!f.role ||
        f.role === (m.status === "invited" ? "invited" : m.workspaceRole)) &&
      (!f.service || m[f.service as "ecl" | "leases"] !== "none") &&
      (!f.mfa || f.mfa === (m.mfa ? "on" : "off")),
  );

  const send = async (invites: Invite[]) => {
    const emails = invites.map((i) => i.email.toLowerCase());
    const bad = emails.find((e) => !EMAIL.test(e));
    if (bad) throw new Error(`${bad} isn't a valid email address.`);
    const other = domains.length ? emails.find((e) => !domains.some((d) => e.endsWith("@" + d))) : undefined;
    if (other)
      throw new Error(
        `Only @${DOMAIN} addresses are allowed (workspace security policy).`,
      );
    const dupe = emails.find((e) => rows.some((r) => r.email === e));
    if (dupe) throw new Error(`${dupe} is already in this workspace.`);
    let sent = 0;
    // API takes one workspace role per call: send each role group separately.
    for (const role of [...new Set(invites.map((i) => i.role))]) {
      const r = await inviteM.mutateAsync({ emails: invites.filter((i) => i.role === role).map((i) => i.email.toLowerCase()), workspaceRole: role as "admin" | "member", roles: { ecl: "analyst", leases: "none" } });
      sent += r.sent;
    }
    setFresh(emails);
    toast.success(
      `${sent} invite${sent === 1 ? "" : "s"} sent. They expire in 7 days`,
      { description: "ECL role Analyst by default. Change roles below." },
    );
  };

  const columns = useMemo<ColumnDef<Member>[]>(
    () => [
      {
        id: "member",
        header: "Member",
        cell: ({ row: { original: m } }) => (
          <span className="flex items-center gap-3">
            <Avatar identifier={m.name} className="size-7" />
            <span className="flex min-w-0 flex-col">
              <span className="text-content-emphasis truncate font-medium">
                {m.name}
              </span>
              <span className="text-content-subtle truncate text-xs">
                {m.email}
              </span>
            </span>
          </span>
        ),
      },
      {
        id: "workspace",
        header: "Workspace role",
        cell: ({ row: { original: m } }) =>
          m.status === "invited" ? (
            <ToneBadge tone="info">Invited</ToneBadge>
          ) : m.status === "disabled" ? (
            <ToneBadge tone="neutral">Disabled</ToneBadge>
          ) : m.workspaceRole === "member" ? (
            <span className="text-content-default">Member</span>
          ) : (
            <ToneBadge
              tone={m.workspaceRole === "owner" ? "positive" : "neutral"}
            >
              {label(m.workspaceRole)}
            </ToneBadge>
          ),
      },
      {
        id: "ecl",
        header: "ECL role",
        cell: ({ row: { original: m } }) => (
          <RoleCell
            m={m}
            svc="ecl"
            onChange={(v) =>
              patch(
                m.id,
                { ecl: v as EclRole },
                `${m.name}: ECL role is now ${label(v)}`,
              )
            }
          />
        ),
      },
      {
        id: "leases",
        header: "Leases role",
        cell: ({ row: { original: m } }) => (
          <RoleCell
            m={m}
            svc="leases"
            onChange={(v) =>
              patch(
                m.id,
                { leases: v as LeasesRole },
                `${m.name}: Leases role is now ${label(v)}`,
              )
            }
          />
        ),
      },
      {
        id: "mfa",
        header: "MFA",
        cell: ({ row: { original: m } }) =>
          m.status === "invited" ? (
            <span className="text-content-muted">Not yet</span>
          ) : m.mfa ? (
            <span className="inline-flex items-center gap-1 text-content-success">
              <Check className="size-3.5" />
              On
            </span>
          ) : (
            <ToneBadge tone="warning">Off</ToneBadge>
          ),
      },
      {
        id: "last",
        header: "Last active",
        cell: ({ row: { original: m } }) =>
          m.status === "invited" ? (
            <span className="text-content-subtle flex flex-wrap items-center gap-1.5">
              {m.lastActive === "Never" ? "Expires tomorrow" : m.lastActive}
              <button
                type="button"
                className={link}
                onClick={(e) => {
                  e.stopPropagation();
                  resend.mutate(m.id, ok(`Invite resent to ${m.email}`));
                }}
              >
                Resend
              </button>
              ·
              <button
                type="button"
                className={link}
                onClick={(e) => {
                  e.stopPropagation();
                  revoke.mutate(m.id, ok(`Invite to ${m.email} revoked`));
                }}
              >
                Revoke
              </button>
            </span>
          ) : (
            <span className="text-content-subtle">{m.lastActive}</span>
          ),
      },
      {
        id: "menu",
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row: { original: m } }) =>
          m.workspaceRole === "owner" ? (
            <Tooltip content="The owner can't be removed">
              <span className="text-content-muted inline-flex size-8 items-center justify-center">
                <Lock className="size-4" aria-label="Owner" />
              </span>
            </Tooltip>
          ) : (
            <RowMenu
              m={m}
              admins={admins}
              onPatch={(p, msg) => patch(m.id, p, msg)}
              onRemove={() => setRemoving(m)}
            />
          ),
      },
      // eslint-disable-next-line react-hooks/exhaustive-deps
    ],
    [admins],
  );

  const filtered = Boolean(q || f.role || f.service || f.mfa);
  const { table, ...tableProps } = useTable<Member>({
    data: list,
    loading: mq.isPending,
    error: mq.error?.message,
    columns,
    getRowId: (m) => m.id,
    resourceName: (p) => (p ? "members" : "member"),
    rowProps: (row) => ({
      className: cn(
        row.original.status === "disabled" && "opacity-60",
        fresh.includes(row.original.email) && "bg-brand-50/60",
      ),
    }),
    emptyState: (
      <EmptyState
        icon={SearchX}
        title="No members match"
        description="Try a different search or clear the filters."
      >
        {filtered && (
          <Button
            variant="secondary"
            className="h-8 w-fit"
            text="Clear filters"
            onClick={() => {
              setQ("");
              setF({ role: "", service: "", mfa: "" });
            }}
          />
        )}
      </EmptyState>
    ),
  });

  const sel = (k: keyof typeof f, name: string, opts: [string, string][]) => (
    <Select
      aria-label={`Filter by ${name}`}
      value={f[k]}
      onChange={(e) => setF((x) => ({ ...x, [k]: e.target.value }))}
      className="h-9 w-40"
    >
      <option value="">{name}: all</option>
      {opts.map(([v, l]) => (
        <option key={v} value={v}>
          {l}
        </option>
      ))}
    </Select>
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative w-full sm:w-64">
          <span className="sr-only">Search members</span>
          <Search
            className="text-content-subtle pointer-events-none absolute left-3 top-1/2 z-10 size-4 -translate-y-1/2"
            aria-hidden
          />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search members"
            className="h-9 pl-9"
          />
        </label>
        {sel("role", "Role", [
          ["owner", "Owner"],
          ["admin", "Admin"],
          ["member", "Member"],
          ["invited", "Invited"],
        ])}
        {sel("service", "Service", [
          ["ecl", "Expected Credit Loss"],
          ["leases", "Lease Accounting"],
        ])}
        {sel("mfa", "MFA", [
          ["on", "On"],
          ["off", "Off"],
        ])}
        <Button
          className="h-9 w-fit sm:ml-auto"
          icon={<UserPlus className="size-4" />}
          text="Invite members"
          onClick={() => setInvite(true)}
        />
      </div>
      <Table {...tableProps} table={table} />
      <p className="text-content-subtle text-xs">
        The owner can&apos;t be removed. At least one administrator is required.
        Pick a role in the table to change it.
      </p>
      <InviteMembersModal
        open={invite}
        onOpenChange={setInvite}
        title="Invite members"
        description={`Only @${DOMAIN} addresses. People who already have a Komputy account join with their existing login. Invites expire in 7 days.`}
        roles={[
          { value: "member", label: "Member" },
          { value: "admin", label: "Admin" },
        ]}
        onSubmit={send}
      />
      <ConfirmModal
        open={removing !== null}
        onOpenChange={(o) => !o && setRemoving(null)}
        variant="danger"
        title={`Remove ${removing?.name ?? ""}?`}
        description="They lose access to this workspace straight away. Their past work and audit history stay."
        confirmText="Remove member"
        onConfirm={() => {
          const m = removing!;
          remove.mutate(m.id, ok(`${m.name} removed`));
        }}
      />
    </div>
  );
}
