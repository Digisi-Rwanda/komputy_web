import type { Metadata } from "next";

// private screens: keep them out of search results even when linked from elsewhere
export const metadata: Metadata = { robots: { index: false, follow: false } };

import { WorkspaceShell } from "@/components/komputy/shell/workspace-shell";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <WorkspaceShell>{children}</WorkspaceShell>;
}
