import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { CheckEmail } from "@/components/auth/EmailForms";
import { panels } from "@/lib/content/auth";

export const metadata: Metadata = { title: "Check your email · Komputy", robots: { index: false } };

export default function Page({ searchParams }: PageProps<"/verify-email-pending">) {
  return (
    <AuthShell eyebrow="Verify your email" title={["Check your inbox.", "One link to go."]} panel={panels.verify} alt="signIn">
      <Suspense>
        <CheckEmail searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}
