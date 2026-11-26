import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CircleAlert, CircleX, Clock, KeyRound, Lock } from "lucide-react";
import { AuthCard } from "@/components/komputy/auth/auth-card";
import { LinkButton } from "@/components/komputy/auth/link-button";
import { one } from "@/lib/search";

export const metadata: Metadata = { title: "Sign in problem", robots: { index: false } };

const REASONS: Record<string, { icon: ReactNode; tone: "brand" | "warning" | "negative"; title: string; sub: string; action: [string, string] }> = {
  "session-expired": { icon: <Clock />, tone: "warning", title: "Session expired", sub: "Please sign in again to continue where you left off.", action: ["Sign in", "/sign-in?expired=1"] },
  disabled: { icon: <Lock />, tone: "negative", title: "Account disabled", sub: "Your administrator disabled this account. Contact your workspace administrator.", action: ["Back to sign in", "/sign-in"] },
  suspended: { icon: <CircleAlert />, tone: "warning", title: "Workspace suspended", sub: "You can sign in and export, but not upload.", action: ["Continue view only", "/hub"] },
  "sso-not-configured": { icon: <KeyRound />, tone: "brand", title: "SSO not configured", sub: "SSO isn't set up for your domain. Sign in with your password instead.", action: ["Sign in with password", "/sign-in"] },
};

export default async function AuthErrorPage({ searchParams }: PageProps<"/auth/error">) {
  const sp = await searchParams;
  const r = REASONS[one(sp.reason)];
  if (r) return <AuthCard icon={r.icon} tone={r.tone} title={r.title} sub={r.sub}><LinkButton href={r.action[1]} variant="brand">{r.action[0]}</LinkButton></AuthCard>;
  const ref = one(sp.ref).replace(/[^\w-]/g, "").slice(0, 40) || "auth_unknown";
  return (
    <AuthCard icon={<CircleX />} tone="negative" title="Something went wrong signing you in" sub={<>Your data is safe.<span className="block pt-2 font-mono text-xs">Ref: {ref}</span></>}>
      <LinkButton href="/sign-in" variant="brand">Try again</LinkButton>
    </AuthCard>
  );
}
