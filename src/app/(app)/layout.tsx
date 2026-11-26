import { WorkspaceShell } from "@/components/komputy/shell/workspace-shell";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <WorkspaceShell>{children}</WorkspaceShell>;
}
