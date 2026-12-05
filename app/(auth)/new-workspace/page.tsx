import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { NewWorkspaceForm } from "@/components/auth/Workspaces";
import { panels } from "@/lib/content/auth";

export const metadata: Metadata = { title: "Create a workspace · Komputy", robots: { index: false } };

export default function Page() {
  return (
    <AuthShell eyebrow="New workspace" title={["Create a", "workspace."]} panel={panels.workspace} lead="You'll be its owner. Each workspace keeps its own data, roles and billing.">
      <NewWorkspaceForm />
    </AuthShell>
  );
}
