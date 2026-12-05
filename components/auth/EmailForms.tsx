"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useRef, useState, type FormEvent } from "react";
import { ButtonLink } from "@/components/atoms/Button";
import { Field, FormNotice, Input } from "@/components/atoms/Form";
import { call, go, isEmail, msgOf, one, type SP } from "@/lib/auth/api";
import { authLink } from "./AuthShell";
import { Submit } from "./bits";

/** Resend the verification email with a 60 s cooldown. Asks for the address when we don't have it. */
function Resend({ initial }: { initial: string }) {
  const [email, setEmail] = useState(initial);
  const [left, setLeft] = useState(0);
  const [state, setState] = useState<{ pending?: boolean; ok?: string; error?: string }>({});
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isEmail(email)) { setState({ error: "Enter a valid email address." }); return; }
    setState({ pending: true });
    try {
      const r = await call<{ message: string }>("/api/auth/verify-email/resend", { body: { email: email.trim() } });
      setState({ ok: r?.message || `We sent a new link to ${email}.` });
      setLeft(60);
    } catch (er) { setState({ error: msgOf(er) }); }
  };
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      {state.ok && <FormNotice tone="success">{state.ok}</FormNotice>}
      {state.error && <FormNotice>{state.error}</FormNotice>}
      {!initial && (
        <Field label="Work email" htmlFor="ve-email"><Input id="ve-email" type="email" autoComplete="email" placeholder="you@institution.com" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
      )}
      <Submit pending={state.pending} pendingText="Sending…" disabled={left > 0}>{left > 0 ? `Resend in 0:${String(left).padStart(2, "0")}` : "Resend email"}</Submit>
    </form>
  );
}

export function CheckEmail({ searchParams }: { searchParams: SP }) {
  const email = one(use(searchParams).email);
  return (
    <div className="flex flex-col gap-6">
      <p className="text-[1rem] text-ink-2">We sent a verification link to <span className="text-ink">{email || "your work email"}</span>. Open it on this device to finish setting up your workspace.</p>
      <ButtonLink href="mailto:" variant="outline" className="w-full">Open email app</ButtonLink>
      <Resend initial={email} />
      <p className="text-[0.9rem] text-muted">Wrong address? <Link href="/sign-up" className={authLink}>Sign up again</Link></p>
    </div>
  );
}

/** Posts ?token= once on load; shows verifying, verified (auto-continue) or invalid/expired with a resend. */
export function VerifyEmail({ searchParams }: { searchParams: SP }) {
  const token = one(use(searchParams).token);
  const router = useRouter();
  const sent = useRef(false);
  const [state, setState] = useState<{ next?: string; error?: string }>(token ? {} : { error: "This link is missing its token." });
  const [n, setN] = useState(3);

  useEffect(() => {
    if (sent.current || !token) return;
    sent.current = true;
    call<{ next: string }>("/api/auth/verify-email", { body: { token } }).then((r) => setState({ next: r?.next || "/hub" }), (e) => setState({ error: msgOf(e) }));
  }, [token]);
  useEffect(() => {
    if (!state.next) return;
    if (n === 0) { go(state.next, router.push); return; }
    const t = setTimeout(() => setN(n - 1), 1000);
    return () => clearTimeout(t);
  }, [n, state.next, router]);

  if (state.error) return (
    <div className="flex flex-col gap-6">
      <FormNotice>{state.error} Verification links expire after 24 hours and work once.</FormNotice>
      <Resend initial="" />
    </div>
  );
  if (!state.next) return <FormNotice tone="info"><span aria-live="polite">Verifying your email…</span></FormNotice>;
  return (
    <div className="flex flex-col gap-6">
      <FormNotice tone="success">Email verified. Your workspace is ready.</FormNotice>
      <Submit type="button" onClick={() => go(state.next, router.push)}>Continue to Komputy</Submit>
      <p aria-live="polite" className="font-mono text-[0.72rem] uppercase text-muted">Redirecting in {n}…</p>
    </div>
  );
}
