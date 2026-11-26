import type { Metadata } from "next";
import { KeyRound } from "lucide-react";
import { AuthCard } from "@/components/komputy/auth/auth-card";
import { MfaForm } from "@/components/komputy/auth/mfa-form";
import { one } from "@/lib/search";

export const metadata: Metadata = { title: "Two step verification", robots: { index: false } };

export default async function MfaPage({ searchParams }: PageProps<"/sign-in/mfa">) {
  const next = one((await searchParams).next);
  return (
    <AuthCard icon={<KeyRound />} title="Enter your code" sub="Open your authenticator app for your Komputy account.">
      <MfaForm next={next} />
    </AuthCard>
  );
}
