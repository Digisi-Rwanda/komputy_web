"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CircleCheck, CircleX } from "lucide-react";
import { useSession } from "@/lib/auth/session";
import { AuthCard } from "./auth-card";
import { Button } from "@/components/ui/button";
import { authLink } from "./auth-card";
import { LinkButton } from "./link-button";
import { toast } from "sonner";
import { useResendVerification, useVerifyEmail } from "@/lib/auth/auth";

/** Open mail app, resend with a 60 s cooldown, change email, view only tour link. */
export function CheckEmail({ email }: { email: string }) {
  const [left, setLeft] = useState(0);
  const m = useResendVerification();
  const [sent, setSent] = useState(false);
  useEffect(() => { if (left <= 0) return; const t = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(t); }, [left]);
  const resend = () => m.mutate(email, { onSuccess: () => { setSent(true); setLeft(60); }, onError: (e) => toast.error(e.message) });
  return (
    <div className="flex flex-col items-center gap-3">
      <LinkButton href="mailto:" variant="brand" className="w-full">Open email app</LinkButton>
      <Button variant="secondary" text={left > 0 ? `Resend in 0:${String(left).padStart(2, "0")}` : "Resend email"} loading={m.isPending} disabled={left > 0 || !email} onClick={resend} />
      {sent && <p role="status" className="flex items-center gap-1.5 text-xs text-green-700"><CircleCheck aria-hidden className="size-3.5" />We sent a new link to {email || "your email"}.</p>}
      <Link href="/sign-up" className={`text-sm ${authLink}`}>Change email</Link>
      <p className="mt-2 w-full rounded-lg border border-border-subtle bg-bg-muted px-4 py-3 text-center text-xs text-content-subtle">
        You can look around in <Link href="/hub?tour=1" className={authLink}>view only mode</Link> meanwhile. Uploads unlock once you verify.
      </p>
    </div>
  );
}

/** Verifies ?token= once, then shows verified (auto continue) or the invalid link state. */
export function VerifyEmail({ token }: { token: string }) {
  const { signIn, workspace } = useSession();
  const m = useVerifyEmail();
  const [next, setNext] = useState<string>();
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current || !token) return;
    sent.current = true;
    m.mutate(token, { onSuccess: async (r) => { await signIn(); setNext(r.next); } });
  }, [token, m, signIn]);
  if (!token || m.isError) return (
    <AuthCard icon={<CircleX />} tone="negative" title="This link isn't valid" sub={m.error?.message ?? "It may have expired or already been used."}>
      <LinkButton href="/verify-email-pending">Send a new link</LinkButton>
    </AuthCard>
  );
  if (!next) return <AuthCard icon={<CircleCheck />} title="Verifying your email" sub="One moment..." />;
  return (
    <AuthCard icon={<CircleCheck />} tone="positive" title="Email verified" sub={workspace.name ? `Your workspace ${workspace.name} is ready.` : "Your account is ready."}>
      <Verified next={next} />
    </AuthCard>
  );
}

/** Verified: auto continue after 3 s. */
export function Verified({ next = "/onboarding" }: { next?: string }) {
  const router = useRouter();
  const [n, setN] = useState(3);
  useEffect(() => { if (n === 0) { router.push(next); return; } const t = setTimeout(() => setN(n - 1), 1000); return () => clearTimeout(t); }, [n, router, next]);
  return (
    <div className="flex flex-col items-center gap-3">
      <LinkButton href={next} variant="brand" className="w-full">Continue to Komputy</LinkButton>
      <p aria-live="polite" className="text-xs text-content-subtle">Redirecting in {n}...</p>
    </div>
  );
}
