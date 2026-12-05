import { notFound } from "next/navigation";
import { WorkspaceDetail } from "@/components/app/platform/workspace-detail";
import { TABS } from "@/components/app/platform/kit";

export const metadata = { title: "Workspace" };

export default async function Page({ params }: { params: Promise<{ id: string; tab: string }> }) {
  const { id, tab } = await params;
  if (!(TABS.platformWorkspace as readonly string[]).includes(tab)) notFound();
  return <WorkspaceDetail id={id} tab={tab} />;
}
