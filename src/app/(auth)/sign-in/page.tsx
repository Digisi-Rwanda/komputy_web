import type { Metadata } from "next";
import { AuthCard } from "@/components/komputy/auth/auth-card";
import { SignInForm } from "@/components/komputy/auth/sign-in-form";
import { one } from "@/lib/search";

export const metadata: Metadata = { title: "Sign in", alternates: { canonical: "/sign-in" } };

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const sp = await searchParams;
  const notice = one(sp["signed-out"]) ? "You've been signed out." : one(sp.expired) ? "Your session expired. Sign in again to continue where you left off." : undefined;
  return (
    <AuthCard title="Sign in to Komputy" sub="Welcome back. Pick up where you left off.">
      <SignInForm next={one(sp.next)} notice={notice} />
    </AuthCard>
  );
}
