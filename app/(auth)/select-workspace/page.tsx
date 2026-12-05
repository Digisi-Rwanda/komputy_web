import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { WorkspacePicker } from "@/components/auth/Workspaces";
import { panels } from "@/lib/content/auth";

export const metadata: Metadata = { title: "Choose a workspace · Komputy", robots: { index: false } };

export default function Page({ searchParams }: PageProps<"/select-workspace">) {
  return (
    <AuthShell eyebrow="Workspaces" title={["Choose a", "workspace."]} panel={panels.workspace}>
      <Suspense>
        <WorkspacePicker searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}
