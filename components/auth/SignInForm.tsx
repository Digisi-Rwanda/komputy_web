"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState, type FormEvent } from "react";
import { Checkbox, Field, FormNotice, Input } from "@/components/atoms/Form";
import { call, fieldsOf, go, isEmail, lockInfo, MFA_KEY, mmss, msgOf, one, type SP } from "@/lib/auth/api";
import { authLink } from "./AuthShell";
import { PasswordField, Submit } from "./bits";

type SignInResult = { next: string; mfaRequired: boolean; challenge?: string };

/** Sign in: validation, attempts left, lock countdown, MFA hand-off. */
export function SignInForm({ searchParams }: { searchParams: SP }) {
  const sp = use(searchParams);
  const next = one(sp.next);
  const notice = sp.idle ? "You were signed out after 30 minutes without activity. Sign in to carry on where you left off." : sp.expired ? "Your session expired. Sign in again to continue." : sp["signed-out"] ? "You've been signed out." : sp.reset ? "Password updated. Sign in with your new password." : null;
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const locked = lockedUntil != null && lockedUntil > now;

  useEffect(() => {
    if (!lockedUntil) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [lockedUntil]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const password = String(fd.get("password") ?? "");
    const errs = { email: isEmail(email) ? undefined : "Enter a valid email address.", password: password ? undefined : "Enter your password." };
    setErrors(errs);
    setError(null);
    if (errs.email || errs.password) return;
    setPending(true);
    try {
      const r = await call<SignInResult>("/api/auth/sign-in", { body: { email: email.trim(), password, keep: fd.get("keep") === "on", next: next.startsWith("/") ? next : undefined } });
      if (r.mfaRequired && r.challenge) {
        sessionStorage.setItem(MFA_KEY, r.challenge);
        router.push(`/sign-in/mfa?next=${encodeURIComponent(r.next)}`);
        return;
      }
      go(r.next, router.push);
    } catch (err) {
      setPending(false);
      const { attemptsLeft, lockedUntil: until } = lockInfo(err);
      if (until) { setLockedUntil(until); setNow(Date.now()); return; }
      setErrors({ email: fieldsOf(err).email });
      setError(attemptsLeft != null ? `${msgOf(err)} ${attemptsLeft} ${attemptsLeft === 1 ? "attempt" : "attempts"} left before a short lock.` : msgOf(err));
    }
  };

  return (
    <>
      <form onSubmit={submit} noValidate className="flex flex-col gap-6">
        {notice && !error && !locked && <FormNotice tone="info">{notice}</FormNotice>}
        {locked && <FormNotice>Too many attempts. Try again in <span className="font-mono tabular-nums">{mmss(lockedUntil - now)}</span>, or <Link href="/forgot-password" className={authLink}>reset your password</Link>.</FormNotice>}
        {!locked && error && <FormNotice>{error}</FormNotice>}
        <Field label="Work email" htmlFor="si-email" error={errors.email}>
          <Input id="si-email" name="email" type="email" autoComplete="username" placeholder="you@institution.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={Boolean(errors.email) || undefined} aria-describedby={errors.email ? "si-email-error" : undefined} />
        </Field>
        <PasswordField id="si-password" autoComplete="current-password" placeholder="Your password" error={errors.password}
          aside={<Link href="/forgot-password" className="font-mono text-[0.72rem] uppercase text-muted hover:text-ink">Forgot?</Link>} />
        <Checkbox name="keep" label="Keep me signed in on this device" />
        <Submit pending={pending} pendingText="Signing in…" disabled={locked}>Log in</Submit>
      </form>
    </>
  );
}
