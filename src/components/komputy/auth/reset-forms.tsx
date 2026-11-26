"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { CircleCheck, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { passwordOk } from "@/lib/password";
import { isEmail } from "@/lib/validation";
import { AuthCard, authLink, Field, FormAlert } from "./auth-card";
import { LinkButton } from "./link-button";
import { PasswordField } from "./password-field";
import { ApiError } from "@/lib/api/client";
import { useForgotPassword, useResetPassword } from "@/lib/auth/auth";

export function ForgotForm() {
  const [sent, setSent] = useState<string | null>(null);
  const [error, setError] = useState<string>();
  const m = useForgotPassword();
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    if (!isEmail(email)) { setError("Enter a valid email address."); return; }
    setError(undefined);
    m.mutate(email, { onSuccess: () => setSent(email), onError: (err) => setError(err.message) });
  };
  if (sent) return (
    <AuthCard icon={<Mail />} title="Check your inbox" sub={<>If an account exists for <span className="font-medium text-content-emphasis">{sent}</span>, we sent a reset link. It expires in 1 hour.</>}>
      <LinkButton href="/sign-in">Back to sign in</LinkButton>
    </AuthCard>
  );
  return (
    <AuthCard title="Reset your password" sub="Enter your email and we'll send you a reset link.">
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Field label="Email" htmlFor="fp-email" error={error}><Input id="fp-email" name="email" type="email" autoComplete="email" placeholder="you@company.com" autoFocus aria-invalid={Boolean(error) || undefined} className={error ? "border-red-500" : undefined} /></Field>
        <Button type="submit" variant="brand" text="Send reset link" loading={m.isPending} />
        <Link href="/sign-in" className="text-center text-sm font-medium text-content-subtle hover:text-content-emphasis">Back to sign in</Link>
      </form>
    </AuthCard>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [done, setDone] = useState(false);
  const [err, setErr] = useState<{ password?: string; confirm?: string; link?: boolean }>({});
  const m = useResetPassword();
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const pw = String(fd.get("password") ?? ""), confirm = String(fd.get("confirm") ?? "");
    const next = { password: passwordOk(pw) ? undefined : "Use 12+ characters that aren't in known breaches.", confirm: pw === confirm ? undefined : "Passwords don't match." };
    setErr(next);
    if (next.password || next.confirm) return;
    if (!token) { setErr({ link: true }); return; }
    m.mutate({ token, password: pw, confirm }, {
      onSuccess: () => setDone(true),
      onError: (e) => setErr(e instanceof ApiError && e.isValidation && (e.fields.password || e.fields.confirm) ? { password: e.fields.password, confirm: e.fields.confirm } : { link: true }),
    });
  };
  if (done) return (
    <AuthCard icon={<CircleCheck />} tone="positive" title="Password updated" sub="All other sessions were signed out. Sign in with your new password.">
      <LinkButton href="/sign-in" variant="brand">Sign in</LinkButton>
    </AuthCard>
  );
  return (
    <AuthCard title="Choose a new password" sub="Use 12+ characters that aren't in known breaches.">
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        {err.link && <FormAlert>This reset link has expired or was already used. <Link href="/forgot-password" className={authLink}>Request a new link</Link></FormAlert>}
        <Field label="New password" htmlFor="rp-password" error={err.password}><PasswordField id="rp-password" meter autoComplete="new-password" invalid={Boolean(err.password)} autoFocus /></Field>
        <Field label="Confirm password" htmlFor="rp-confirm" error={err.confirm}><PasswordField id="rp-confirm" name="confirm" autoComplete="new-password" invalid={Boolean(err.confirm)} /></Field>
        <p className="text-xs text-content-subtle">For your security, all other sessions will be signed out.</p>
        <Button type="submit" variant="brand" text="Update password" loading={m.isPending} />
      </form>
    </AuthCard>
  );
}
