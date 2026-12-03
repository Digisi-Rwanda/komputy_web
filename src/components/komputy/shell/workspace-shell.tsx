"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { WorkspaceSwitcher } from "@/components/blocks/app-shell/workspace-switcher";
import { BannerStack } from "@/components/komputy/shell/banner-stack";
import { KomputyShell } from "@/components/komputy/shell/komputy-shell";
import { workspaceSections } from "@/components/komputy/shell/nav";
import { UsageMeter } from "@/components/komputy/shell/usage-meter";
import { APP_NAV, APP_NAV_FOOTER } from "@/lib/nav";
import { useSession } from "@/lib/auth/session";

const ROLE = { owner: "Owner", admin: "Administrator", member: "Member", staff: "Platform staff" } as const;

/** Workspace app frame: switcher, product nav, admin nav, trial meter, notices. */
export function WorkspaceShell({ children }: { children: ReactNode }) {
  const s = useSession();
  const router = useRouter();
  const live = s.data?.supportSession;
  const support = live ? { ...live, until: live.until ? new Date(live.until).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "the session ends" } : undefined;
  const trial = s.workspace.entitlements.filter((e) => e.state === "trial").map((e) => `/${e.service}`);
  return (
    <KomputyShell
      sections={workspaceSections(APP_NAV, APP_NAV_FOOTER, trial)}
      sectionForPath={(p) => (p.startsWith("/admin") ? "workspace" : p.startsWith("/locked/") ? p.split("/")[2] : undefined)}
      header={
        <WorkspaceSwitcher
          workspaces={s.workspaces.map((w) => ({ id: w.id, name: w.name, logoUrl: w.logo, description: w.id === s.workspace.id ? ROLE[s.role] : w.country }))}
          value={s.workspace.id}
          onValueChange={(id) => {
            if (id === s.workspace.id) return;
            const name = s.workspaces.find((w) => w.id === id)?.name;
            s.setWorkspace(id, "/hub").then((next) => { toast.success(`Switched to ${name}`, { description: "No new sign in needed." }); router.push(next); }, (e: Error) => toast.error(e.message));
          }}
          onCreate={() => router.push("/onboarding")}
        />
      }
      sidebarFooter={<UsageMeter workspace={s.workspace} />}
      banners={<BannerStack workspace={s.workspace} mfa={s.user.mfa}
        suspendedReason={s.data?.suspended ? "Access is paused" : undefined}
        support={support} />}
    >
      {children}
    </KomputyShell>
  );
}
