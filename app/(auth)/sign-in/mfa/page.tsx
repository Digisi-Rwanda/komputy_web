import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { MfaForm } from "@/components/auth/MfaForm";
import { panels } from "@/lib/content/auth";

export const metadata: Metadata = { title: "Two-step verification · Komputy", robots: { index: false } };

export default function Page({ searchParams }: PageProps<"/sign-in/mfa">) {
  return (
    <AuthShell eyebrow="Two-step verification" title={["One more step.", "Enter your code."]} panel={panels.mfa} lead="Open your authenticator app and enter the 6 digit code for Komputy.">
      <Suspense>
        <MfaForm searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}
