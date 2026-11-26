import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { AuthCard, WhatYouGet } from "@/components/komputy/auth/auth-card";
import { CheckEmail } from "@/components/komputy/auth/check-email";
import { one } from "@/lib/search";

export const metadata: Metadata = { title: "Check your inbox", robots: { index: false } };

export default async function VerifyPendingPage({ searchParams }: PageProps<"/verify-email-pending">) {
  const email = one((await searchParams).email).slice(0, 200);
  return (
    <WhatYouGet>
      <AuthCard icon={<Mail />} title="Check your inbox" sub={<>We sent a link to <span className="font-medium text-content-emphasis">{email || "your email"}</span>. It expires in 24 hours.</>}>
        <CheckEmail email={email} />
      </AuthCard>
    </WhatYouGet>
  );
}
