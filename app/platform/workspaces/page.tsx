import type { Metadata } from "next";
import { WorkspacesList } from "@/components/app/platform/workspaces-list";

export const metadata: Metadata = { title: "Workspaces" };

export default function Page() {
  return <WorkspacesList />;
}
