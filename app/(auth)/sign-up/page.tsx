import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { SignUpForm } from "@/components/auth/SignUpForm";
import { panels } from "@/lib/content/auth";

export const metadata: Metadata = { title: "Start free trial · Komputy", robots: { index: false } };

export default function Page({ searchParams }: PageProps<"/sign-up">) {
  return (
    <AuthShell eyebrow="Start free trial" title={["14 days free.", "No card needed."]} panel={panels.signUp} alt="signIn">
      <Suspense>
        <SignUpForm searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}
