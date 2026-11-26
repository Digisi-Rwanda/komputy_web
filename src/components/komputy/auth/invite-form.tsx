"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { passwordOk } from "@/lib/password";
import { useSession } from "@/lib/auth/session";
import { toast } from "sonner";
import { authLink, Field } from "./auth-card";
import { LinkButton } from "./link-button";
import { PasswordField } from "./password-field";
import { ApiError } from "@/lib/api/client";
import { useAcceptInvite } from "@/lib/auth/auth";

/** Existing account: sign in and join. New: name + password. Never creates a second workspace. */
export function InviteForm({ id, email, tenant, existing }: { id: string; email: string; tenant: string; existing: boolean }) {
  const router = useRouter();
  const { signIn } = useSession();
  const [err, setErr] = useState<Record<string, string | undefined>>({});
  const [terms, setTerms] = useState(false);
  const m = useAcceptInvite(id);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (!existing) {
      const next = {
        name: String(fd.get("name") ?? "").trim().length < 2 ? "Enter your full name." : undefined,
        password: passwordOk(String(fd.get("password") ?? "")) ? undefined : "Use 12+ characters that aren't in known breaches.",
        terms: terms ? undefined : "Please accept the Terms and Privacy Policy.",
      };
      setErr(next);
      if (next.name || next.password || next.terms) return;
    }
    m.mutate(existing ? { mode: "existing" } : { mode: "new", name: String(fd.get("name") ?? "").trim(), password: String(fd.get("password") ?? ""), terms }, {
      onSuccess: async (r) => { await signIn(); toast.success(`You joined ${tenant}`); router.push(r.next || "/hub?welcome=1"); },
      onError: (er) => {
        // Existing account but signed out: sign in first, then come back here.
        if (existing && er instanceof ApiError && er.isAuth) { router.push(`/sign-in?next=${encodeURIComponent(`/invite/${id}`)}`); return; }
        if (er instanceof ApiError && Object.keys(er.fields).length) setErr(er.fields); else toast.error(er.message);
      },
    });
  };
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      {existing ? (
        <p className="text-center text-sm text-content-subtle">You already have a Komputy account ({email}).</p>
      ) : (
        <>
          <Field label="Full name" htmlFor="in-name" required error={err.name}><Input id="in-name" name="name" autoComplete="name" className={err.name ? "border-red-500" : undefined} /></Field>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="in-email" className="text-sm font-medium text-content-emphasis">Email address</label>
            <div className="relative">
              <Lock aria-hidden className="pointer-events-none absolute left-3 top-1/2 z-10 size-4 -translate-y-1/2 text-content-muted" />
              <Input id="in-email" value={email} readOnly className="pl-9" aria-describedby="in-email-help" />
            </div>
            <p id="in-email-help" className="text-xs text-content-subtle">From your invite.</p>
          </div>
          <Field label="Password" htmlFor="in-password" required error={err.password}><PasswordField id="in-password" meter autoComplete="new-password" invalid={Boolean(err.password)} /></Field>
          <label className="flex items-start gap-2 text-sm text-content-default">
            <Checkbox checked={terms} onCheckedChange={(v) => setTerms(v === true)} className="mt-0.5 data-[state=checked]:border-brand-600 data-[state=checked]:bg-brand-600" />
            <span>I agree to the <Link href="/legal/terms" className={authLink}>Terms</Link> and <Link href="/legal/privacy" className={authLink}>Privacy Policy</Link></span>
          </label>
          {err.terms && <p role="alert" className="-mt-2 text-xs text-content-error">{err.terms}</p>}
        </>
      )}
      <Button type="submit" variant="brand" text={existing ? "Sign in and join" : "Create account and join"} loading={m.isPending} />
      {existing
        ? <LinkButton href="/" variant="outline" className="self-center">Decline</LinkButton>
        : <p className="text-center text-xs text-content-subtle">You&apos;re joining an existing workspace: no new workspace is created.</p>}
    </form>
  );
}
