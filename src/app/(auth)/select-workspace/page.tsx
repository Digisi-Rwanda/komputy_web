import type { Metadata } from "next";
import { WorkspacePicker } from "@/components/komputy/auth/workspace-picker";
import { one } from "@/lib/search";

export const metadata: Metadata = { title: "Choose a workspace" };

export default async function SelectWorkspacePage({ searchParams }: PageProps<"/select-workspace">) {
  const q = await searchParams;
  return <WorkspacePicker next={one(q.next) || "/hub"} error={one(q.error)} />;
}
