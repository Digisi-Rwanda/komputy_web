import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { InviteForm } from "@/components/auth/InviteForm";
import { panels } from "@/lib/content/auth";

export const metadata: Metadata = { title: "Join a workspace · Komputy", robots: { index: false } };

export default function Page({ params }: PageProps<"/invite/[token]">) {
  return (
    <AuthShell eyebrow="You're invited" title={["Join your team", "on Komputy."]} panel={panels.invite} alt="signIn">
      <Suspense>
        <InviteForm params={params} />
      </Suspense>
    </AuthShell>
  );
}
