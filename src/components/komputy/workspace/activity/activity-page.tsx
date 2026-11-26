"use client";

import { PageShell } from "@/components/komputy/shared/page-shell";
import { AuditLog } from "@/components/komputy/workspace/activity/audit-log";
import { useAuditFeed } from "@/lib/workspace/activity";

/** Audit log fed by the API: "activity" (members) or "audit" (admins), paged by cursor. */
export function AuditFeed({ source, initialQuery }: { source: "activity" | "audit"; initialQuery?: string }) {
  const q = useAuditFeed(source);
  return <AuditLog events={q.data?.pages.flatMap((p) => p.items) ?? []} initialQuery={initialQuery} loading={q.isPending} error={q.error?.message} more={q.hasNextPage ? () => q.fetchNextPage() : undefined} total={q.data?.pages[0]?.total} />;
}

/** Everything that happened in the workspace, newest first (same events as the admin audit log). */
export function ActivityPage() {
  return (
    <PageShell title="Activity" description="Everything that happened in this workspace, newest first." breadcrumbs={[{ name: "Activity" }]}>
      <AuditFeed source="activity" />
    </PageShell>
  );
}
