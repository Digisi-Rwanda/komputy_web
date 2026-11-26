"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { AuthMethodsSeparator } from "@/components/blocks/auth/auth-layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { isEmail } from "@/lib/validation";
import { useSession } from "@/lib/auth/session";
import { lockInfo, useSignIn } from "@/lib/auth/auth";
import { ApiError } from "@/lib/api/client";
import { authLink, Field, FormAlert } from "./auth-card";
import { PasswordField } from "./password-field";

const mmss = (ms: number) => `${String(Math.floor(ms / 60000)).padStart(2, "0")}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, "0")}`;
export const MFA_KEY = "komputy-mfa-challenge";

/** Sign in: validation, wrong password with attempts left, lock countdown, SSO not configured, MFA hand off. */
export function SignInForm({ next, notice }: { next?: string; notice?: string }) {
  const router = useRouter();
  const { signIn } = useSession();
  const m = useSignIn();
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [error, setError] = useState<string | null>(null);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [sso, setSso] = useState(false);
  const locked = lockedUntil != null && lockedUntil > now;

  useEffect(() => { if (!lockedUntil) return; const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, [lockedUntil]);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const password = String(fd.get("password") ?? "");
    const errs = { email: isEmail(email) ? undefined : "Enter a valid email address.", password: password ? undefined : "Enter your password." };
    setErrors(errs); setError(null); setSso(false);
    if (errs.email || errs.password) return;
    const to = next?.startsWith("/") ? next : undefined;
    m.mutate({ email, password, keep: fd.get("keep") === "on", next: to }, {
      onSuccess: async (r) => {
        if (r.mfaRequired && r.challenge) { sessionStorage.setItem(MFA_KEY, r.challenge); router.push(`/sign-in/mfa?next=${encodeURIComponent(r.next)}`); return; }
        await signIn();
        router.push(r.next);
      },
      onError: (err) => {
        const { attemptsLeft, lockedUntil: until } = lockInfo(err);
        if (until) { setLockedUntil(until.getTime()); setNow(Date.now()); return; }
        setErrors(err instanceof ApiError ? { email: err.fields.email?.trim() || undefined } : {});
        setError(attemptsLeft != null ? `${err.message} ${attemptsLeft} ${attemptsLeft === 1 ? "attempt" : "attempts"} left before a short lock.` : err.message);
      },
    });
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      {notice && !error && !locked && <FormAlert tone="warning">{notice}</FormAlert>}
      {locked && <FormAlert tone="warning">Too many attempts. Try again in <span className="font-mono tabular-nums">{mmss(lockedUntil - now)}</span>, or <Link href="/forgot-password" className={authLink}>reset your password</Link>.</FormAlert>}
      {!locked && error && <FormAlert>{error}</FormAlert>}
      {sso && <FormAlert tone="warning">SSO isn&apos;t configured for {email.split("@")[1] || "your domain"}. Sign in with your password instead.</FormAlert>}
      <Field label="Email" htmlFor="si-email" error={errors.email}>
        <Input id="si-email" name="email" type="email" autoComplete="username" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={Boolean(errors.email) || undefined} aria-describedby={errors.email ? "si-email-err" : undefined} className={errors.email ? "border-red-500" : undefined} autoFocus />
      </Field>
      <Field label="Password" htmlFor="si-password" error={errors.password} aside={<Link href="/forgot-password" className="text-xs font-medium text-content-subtle hover:text-content-emphasis">Forgot password?</Link>}>
        <PasswordField id="si-password" invalid={Boolean(errors.password)} />
      </Field>
      <label className="flex items-center gap-2 text-sm text-content-default">
        <Checkbox name="keep" className="data-[state=checked]:border-brand-600 data-[state=checked]:bg-brand-600" />Keep me signed in on this device
      </label>
      <Button type="submit" variant="brand" text="Sign in" loading={m.isPending} disabled={locked} />
      <AuthMethodsSeparator />
      <Button type="button" variant="secondary" text="Sign in with SSO" right={<Badge variant="gray">Enterprise</Badge>} onClick={() => setSso(true)} />
      <p className="text-center text-sm text-content-subtle">New to Komputy? <Link href="/sign-up" className={authLink}>Start a free trial</Link></p>
    </form>
  );
}
