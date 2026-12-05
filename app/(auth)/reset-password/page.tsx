import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { ResetForm } from "@/components/auth/ResetForms";
import { panels } from "@/lib/content/auth";

export const metadata: Metadata = { title: "Choose a new password · Komputy", robots: { index: false } };

export default function Page({ searchParams }: PageProps<"/reset-password">) {
  return (
    <AuthShell eyebrow="Reset password" title={["Choose a new", "password."]} panel={panels.reset} alt="signIn">
      <Suspense>
        <ResetForm searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}
