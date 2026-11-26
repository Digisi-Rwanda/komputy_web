import type { Metadata } from "next";
import Link from "next/link";
import { Building2, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { AuthCard, authLink } from "@/components/komputy/auth/auth-card";
import { InviteForm } from "@/components/komputy/auth/invite-form";
import { LinkButton } from "@/components/komputy/auth/link-button";
import { api } from "@/lib/api/client";
import type { InvitePreview } from "@/lib/auth/auth";

export const metadata: Metadata = { title: "Join workspace" };

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export default async function InvitePage({ params }: PageProps<"/invite/[token]">) {
  const token = (await params).token;
  const inv = await api.get<InvitePreview>(`/api/auth/invites/${encodeURIComponent(token)}`).catch(() => null);
  if (!inv?.usable) return (
    <AuthCard icon={<Clock />} tone="warning" title="This invite has expired" sub={`Invites last 7 days.${inv ? ` Ask ${inv.inviter} to send a new one.` : ""}`}>
      <div className="flex flex-col items-center gap-3">
        <LinkButton href="/contact?topic=support" className="w-full">Request a new invite</LinkButton>
        <Link href="/sign-in" className={`text-sm ${authLink}`}>Go to sign in</Link>
      </div>
    </AuthCard>
  );
  return (
    <AuthCard title={<span className="flex flex-col items-center gap-3 text-center"><span className="flex size-14 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-700 text-lg font-semibold text-white">{inv.inviterInitials}</span>{inv.inviter} invited you to join</span>}>
      <div className="mb-6 flex items-center gap-3 rounded-xl border border-border-subtle bg-bg-muted p-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-bg-default"><Building2 aria-hidden className="size-5 text-content-default" /></span>
        <div className="min-w-0">
          <p className="text-sm font-medium text-content-emphasis">{inv.tenant}</p>
          <p className="mt-1 flex flex-wrap gap-1">
            <Badge variant="violetGradient">Workspace: {cap(inv.workspaceRole)}</Badge>
            {Object.entries(inv.serviceRoles).filter(([, r]) => r !== "none").map(([s, r]) => <Badge key={s} variant={r === "reviewer" ? "green" : "gray"}>{s === "ecl" ? "ECL" : "Leases"}: {cap(r)}</Badge>)}
          </p>
        </div>
      </div>
      <InviteForm id={inv.id} email={inv.email} tenant={inv.tenant} existing={inv.existingAccount} />
    </AuthCard>
  );
}
