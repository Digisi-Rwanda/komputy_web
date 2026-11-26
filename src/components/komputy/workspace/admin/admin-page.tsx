"use client";

import { PageShell } from "@/components/komputy/shared/page-shell";
import { AccessDenied } from "@/components/komputy/shared/access-denied";
import { AuditFeed } from "@/components/komputy/workspace/activity/activity-page";
import { AdminOverview } from "@/components/komputy/workspace/admin/overview";
import { DangerZone } from "@/components/komputy/workspace/admin/danger-zone";
import { Members } from "@/components/komputy/workspace/admin/members";
import { WorkspaceProfile } from "@/components/komputy/workspace/admin/profile";
import { Requests } from "@/components/komputy/workspace/admin/requests";
import { WorkspaceSecurity } from "@/components/komputy/workspace/admin/security";
import { Services } from "@/components/komputy/workspace/admin/services";
import { useAccessRequests } from "@/lib/workspace/requests";
import { useCurrentWorkspace } from "@/lib/workspace/workspace";
import { TABS } from "@/lib/nav";
import { ADMIN_LABEL, type AdminTab } from "@/components/komputy/workspace/admin/labels";
import { useSession } from "@/lib/auth/session";


/** Company admin CA1-CA9: one page shell, route tabs, tab body. Admin and owner only; danger zone is owner only. */
export function AdminPage({ tab, q, invite }: { tab: AdminTab; q?: string; invite?: boolean }) {
  const { role, workspace } = useSession();
  const cur = useCurrentWorkspace();
  const open = (useAccessRequests().data ?? []).filter((r) => r.status === "open").length;
  const allowed = role === "owner" || role === "admin" || role === "staff";
  const body = !allowed ? <AccessDenied description="Workspace admin is for owners and administrators." />
    : tab === "danger-zone" && role !== "owner" ? <AccessDenied title="Only the owner can do this" description="Transferring ownership and closing the workspace are owner actions." />
    : {
      overview: <AdminOverview />,
      members: <Members defaultQuery={q} defaultInvite={invite} />,
      services: <Services />,
      requests: <Requests />,
      profile: <WorkspaceProfile />,
      security: <WorkspaceSecurity />,
      "audit-log": <AuditFeed source="audit" initialQuery={q} />,
      "danger-zone": <DangerZone />,
    }[tab];
  return (
    <PageShell
      title="Workspace admin"
      breadcrumbs={[{ name: "Admin", href: "/admin/overview" }, { name: ADMIN_LABEL[tab] }]}
      actions={<span className="border-border-subtle bg-bg-muted text-content-subtle rounded-md border px-2 py-1 font-mono text-xs">WS · {(cur.data?.slug ?? workspace.id.slice(-8)).toUpperCase()}</span>}
      tabs={TABS.admin.map((t) => ({ name: t === "requests" && open ? `${ADMIN_LABEL[t]} (${open})` : ADMIN_LABEL[t], href: `/admin/${t}` }))}
      activeTab={`/admin/${tab}`}
    >
      {body}
    </PageShell>
  );
}
