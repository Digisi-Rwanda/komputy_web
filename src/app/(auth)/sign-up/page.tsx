import type { Metadata } from "next";
import { AuthCard, WhatYouGet } from "@/components/komputy/auth/auth-card";
import { SignUpForm } from "@/components/komputy/auth/sign-up-form";
import { one } from "@/lib/search";

export const metadata: Metadata = { title: "Start your free trial", description: "14 days free, sample data included, no card required.", alternates: { canonical: "/sign-up" } };

export default async function SignUpPage({ searchParams }: PageProps<"/sign-up">) {
  const preselect = one((await searchParams).service);
  return (
    <WhatYouGet>
      <AuthCard title="Start your free trial" sub="Three short steps. No card required.">
        <SignUpForm preselect={preselect} />
      </AuthCard>
    </WhatYouGet>
  );
}
