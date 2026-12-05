"use client";
import Link from "next/link";
import { use, useState, type FormEvent } from "react";
import { ButtonLink } from "@/components/atoms/Button";
import { Field, FormNotice, Input } from "@/components/atoms/Form";
import { call, fieldsOf, isEmail, msgOf, one, passwordOk, PW_RULE, type SP } from "@/lib/auth/api";
import { authLink } from "./AuthShell";
import { PasswordField, Submit } from "./bits";

/** Same answer whether or not the account exists. */
export function ForgotForm() {
  const [sent, setSent] = useState<string | null>(null);
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const [pending, setPending] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    setNotice(undefined);
    if (!isEmail(email)) { setError("Enter a valid email address."); return; }
    setError(undefined);
    setPending(true);
    try { await call("/api/auth/forgot-password", { body: { email } }); setSent(email); } catch (er) { setNotice(msgOf(er)); } finally { setPending(false); }
  };
  if (sent) return (
    <div className="flex flex-col gap-6">
      <FormNotice tone="success">If an account exists for <span className="font-medium">{sent}</span>, we sent a reset link. It expires in 1 hour.</FormNotice>
      <ButtonLink href="/sign-in" variant="outline" arrow className="w-full">Back to log in</ButtonLink>
    </div>
  );
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      {notice && <FormNotice>{notice}</FormNotice>}
      <Field label="Work email" htmlFor="fp-email" error={error}><Input id="fp-email" name="email" type="email" autoComplete="email" placeholder="you@institution.com" aria-invalid={Boolean(error) || undefined} /></Field>
      <Submit pending={pending} pendingText="Sending…">Send reset link</Submit>
      <Link href="/sign-in" className="text-center font-mono text-[0.75rem] uppercase text-muted hover:text-ink">Back to log in</Link>
    </form>
  );
}

export function ResetForm({ searchParams }: { searchParams: SP }) {
  const token = one(use(searchParams).token);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState<{ password?: string; confirm?: string; link?: boolean; other?: string }>(token ? {} : { link: true });
  const [pending, setPending] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const pw = String(fd.get("password") ?? ""), confirm = String(fd.get("confirm") ?? "");
    const next = { password: passwordOk(pw) ? undefined : PW_RULE, confirm: pw === confirm ? undefined : "Passwords don't match.", link: !token };
    setErr(next);
    if (next.password || next.confirm || next.link) return;
    setPending(true);
    try { await call("/api/auth/reset-password", { body: { token, password: pw, confirm } }); setDone(true); } catch (er) {
      const f = fieldsOf(er);
      const status = (er as { status?: number }).status;
      setErr(f.password || f.confirm ? f : status && status < 500 ? { link: true } : { other: msgOf(er) });
    } finally { setPending(false); }
  };
  if (done) return (
    <div className="flex flex-col gap-6">
      <FormNotice tone="success">Password updated. All other sessions were signed out.</FormNotice>
      <ButtonLink href="/sign-in?reset=1" arrow className="w-full">Log in</ButtonLink>
    </div>
  );
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      {err.link && <FormNotice>This reset link has expired or was already used. <Link href="/forgot-password" className={authLink}>Request a new link</Link>.</FormNotice>}
      {err.other && <FormNotice>{err.other}</FormNotice>}
      <PasswordField id="rp-password" label="New password" meter autoComplete="new-password" placeholder="12+ characters" error={err.password} />
      <PasswordField id="rp-confirm" name="confirm" label="Confirm password" autoComplete="new-password" placeholder="Type it again" error={err.confirm} />
      <p className="text-[0.85rem] text-muted">For your security, every other session is signed out.</p>
      <Submit pending={pending} pendingText="Updating…">Update password</Submit>
    </form>
  );
}
