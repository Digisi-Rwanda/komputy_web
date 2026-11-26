import { notFound } from "next/navigation";
import { AdminPage } from "@/components/komputy/workspace/admin/admin-page";
import { ADMIN_LABEL, type AdminTab } from "@/components/komputy/workspace/admin/labels";
import { TABS } from "@/lib/nav";

export function generateStaticParams() {
  return TABS.admin.map((tab) => ({ tab }));
}

export async function generateMetadata({ params }: { params: Promise<{ tab: string }> }) {
  return { title: `${ADMIN_LABEL[(await params).tab as AdminTab] ?? "Admin"} · Workspace admin` };
}

// `?q=` prefilters members / audit log, `?invite=1` opens the invite modal (command menu deep links).
export default async function WorkspaceAdminPage({ params, searchParams }: { params: Promise<{ tab: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const tab = (await params).tab as AdminTab;
  if (!TABS.admin.includes(tab)) notFound();
  const sp = await searchParams;
  return <AdminPage tab={tab} q={typeof sp.q === "string" ? sp.q : undefined} invite={sp.invite === "1"} />;
}
