import { notFound } from "next/navigation";
import { WorkspaceDetail } from "@/components/komputy/platform/workspace-detail";
import { TABS } from "@/lib/nav";

export const metadata = { title: "Workspace" };

export default async function Page({ params }: { params: Promise<{ id: string; tab: string }> }) {
  const { id, tab } = await params;
  if (!(TABS.platformWorkspace as readonly string[]).includes(tab)) notFound();
  return <WorkspaceDetail id={id} tab={tab} />;
}
