import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { VerifyEmail } from "@/components/auth/EmailForms";
import { panels } from "@/lib/content/auth";

export const metadata: Metadata = { title: "Verify email · Komputy", robots: { index: false } };

export default function Page({ searchParams }: PageProps<"/verify-email">) {
  return (
    <AuthShell eyebrow="Verify your email" title={["Confirming your", "email address."]} panel={panels.verify} alt="signIn">
      <Suspense>
        <VerifyEmail searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}
