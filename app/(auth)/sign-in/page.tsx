import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { SignInForm } from "@/components/auth/SignInForm";
import { panels } from "@/lib/content/auth";

export const metadata: Metadata = { title: "Log in · Komputy", robots: { index: false } };

export default function Page({ searchParams }: PageProps<"/sign-in">) {
  return (
    <AuthShell eyebrow="Log in" title={["Welcome back.", "Good to see you."]} panel={panels.signIn} alt="signUp">
      <Suspense>
        <SignInForm searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}
