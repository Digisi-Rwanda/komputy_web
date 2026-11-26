"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { SettingsSection } from "@/components/blocks/dashboard/settings-section";
import { ConfirmModal } from "@/components/blocks/modals/confirm-modal";
import { Button } from "@/components/ui/button";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import { useLeaveWorkspace, useMyWorkspaces } from "@/lib/workspace/workspace";
import { useSession } from "@/lib/auth/session";
import type { Workspace } from "@/types/domain";

const services = (w: Workspace) => w.entitlements.filter((e) => e.state !== "coming-soon")
  .map((e) => `${e.service === "ecl" ? "ECL" : e.service === "leases" ? "Leases" : e.service}${e.state === "trial" ? " (Trial)" : ""}`).join(", ") || "No services yet";

/** NA5.2 my workspaces: switch, leave (owners can't leave). */
export function MyWorkspaces() {
  const router = useRouter();
  const { workspace, setWorkspace } = useSession();
  const mine = useMyWorkspaces();
  const leave = useLeaveWorkspace();
  const ROLE = { owner: "Owner", admin: "Administrator", member: "Member" } as const;
  const [leaving, setLeaving] = useState<Workspace | null>(null);
  return (
    <SettingsSection title="My workspaces" description="Every workspace you belong to. Switching doesn't need a new sign in.">
      {mine.isError && <p className="text-content-subtle py-4 text-sm">{mine.error.message}</p>}
      {(mine.data ?? []).map(({ workspace: w, workspaceRole }) => {
        const role = ROLE[workspaceRole], current = w.id === workspace.id;
        return (
          <div key={w.id} className="flex flex-wrap items-center gap-4 py-4">
            <span className="bg-brand-600 inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-sm font-semibold text-white">{w.initial}</span>
            <span className="min-w-0 flex-1">
              <span className="text-content-emphasis flex items-center gap-2 text-sm font-medium">{w.name}{current && <ToneBadge tone="info">Current</ToneBadge>}</span>
              <span className="text-content-subtle block text-xs">{role} · {services(w)}</span>
            </span>
            {!current && <Button variant="secondary" className="h-8 w-fit" text="Switch" onClick={() => setWorkspace(w.id, "/hub").then((next) => { toast.success(`Switched to ${w.name}`, { description: "No new sign in needed." }); router.push(next); }, (e: Error) => toast.error(e.message))} />}
            {role === "Owner"
              ? <Button variant="outline" className="h-8 w-fit" text="Leave workspace" disabledTooltip="Owners can't leave. Transfer ownership first (Admin, Danger zone)." />
              : <Button variant="outline" className="h-8 w-fit" text="Leave workspace" onClick={() => setLeaving(w)} />}
          </div>
        );
      })}
      <ConfirmModal open={leaving !== null} onOpenChange={(o) => !o && setLeaving(null)} variant="danger" title={`Leave ${leaving?.name ?? ""}?`}
        description="You lose access straight away. An administrator can invite you again." confirmText="Leave workspace"
        onConfirm={() => { const w = leaving!; leave.mutate(w.id, { onSuccess: () => toast(`You left ${w.name}`), onError: (e) => toast.error(e.message) }); }} />
    </SettingsSection>
  );
}
