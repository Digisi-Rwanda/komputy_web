"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState, type FormEvent } from "react";
import { Button, ButtonLink } from "@/components/atoms/Button";
import { Checkbox, Field, FormNotice, Input } from "@/components/atoms/Form";
import { call, fieldsOf, go, msgOf, passwordOk, PW_RULE } from "@/lib/auth/api";
import { PasswordField, Submit } from "./bits";

type Preview = { id: string; email: string; tenant: string; inviter: string; inviterEmail: string; workspaceRole: "owner" | "admin" | "member"; usable: boolean; existingAccount: boolean } | null;
const ROLE = { owner: "Owner", admin: "Admin", member: "Member" };

/** Loads the invite preview, then: new account (name, password, terms) or one-click accept. Never creates a workspace. */
export function InviteForm({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);
  const router = useRouter();
  const [inv, setInv] = useState<{ data?: Preview; error?: string }>({});
  const [attempt, setAttempt] = useState(0);
  const [err, setErr] = useState<Record<string, string | undefined>>({});
  const [terms, setTerms] = useState(false);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const ac = new AbortController();
    call<Preview>(`/api/auth/invites/${encodeURIComponent(token)}`, { signal: ac.signal }).then(
      (data) => setInv({ data }),
      (e) => !ac.signal.aborted && setInv((e as { status?: number }).status === 404 ? { data: null } : { error: msgOf(e) }),
    );
    return () => ac.abort();
  }, [token, attempt]);

  if (inv.error) return (
    <div className="flex flex-col gap-6">
      <FormNotice>{inv.error}</FormNotice>
      <Button variant="outline" className="w-full" onClick={() => { setInv({}); setAttempt((n) => n + 1); }}>Try again</Button>
    </div>
  );
  if (inv.data === undefined) return <FormNotice tone="info"><span aria-live="polite">Loading your invite…</span></FormNotice>;
  if (!inv.data || !inv.data.usable) return (
    <div className="flex flex-col gap-6">
      <FormNotice>This invite is invalid, expired or was already used. Ask the person who invited you to send a new one.</FormNotice>
      <ButtonLink href="/sign-in" variant="outline" arrow className="w-full">Go to log in</ButtonLink>
    </div>
  );
  const i = inv.data;

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") ?? "").trim(), password = String(fd.get("password") ?? "");
    if (!i.existingAccount) {
      const next = { name: name.length < 2 ? "Enter your full name." : undefined, password: passwordOk(password) ? undefined : PW_RULE, terms: terms ? undefined : "Please accept the Terms and Privacy Policy." };
      setErr(next);
      if (next.name || next.password || next.terms) return;
    }
    setPending(true);
    try {
      const r = await call<{ next: string }>(`/api/auth/invites/${encodeURIComponent(token)}/accept`, { body: i.existingAccount ? { mode: "existing" } : { mode: "new", name, password, terms } });
      go(r.next, router.push);
    } catch (er) {
      setPending(false);
      // Existing account but signed out: sign in first, then come back here.
      if (i.existingAccount && (er as { status?: number }).status === 401) { router.push(`/sign-in?next=${encodeURIComponent(`/invite/${token}`)}`); return; }
      const f = fieldsOf(er);
      setErr(Object.keys(f).length ? f : { form: msgOf(er) });
    }
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-y border-line py-4 text-[0.95rem]">
        <dt className="font-mono text-[0.72rem] uppercase leading-6 text-muted">Workspace</dt><dd className="text-ink">{i.tenant}</dd>
        <dt className="font-mono text-[0.72rem] uppercase leading-6 text-muted">Invited by</dt><dd className="min-w-0 break-words text-ink">{i.inviter} <span className="text-muted">· {i.inviterEmail}</span></dd>
        <dt className="font-mono text-[0.72rem] uppercase leading-6 text-muted">Role</dt><dd className="text-ink">{ROLE[i.workspaceRole]}</dd>
      </dl>
      {err.form && <FormNotice>{err.form}</FormNotice>}
      {i.existingAccount ? (
        <p className="text-[0.95rem] text-ink-2">You already have a Komputy account (<span className="break-all text-ink">{i.email}</span>). Accept to add {i.tenant} to your workspaces.</p>
      ) : (
        <>
          <Field label="Full name" htmlFor="in-name" error={err.name}><Input id="in-name" name="name" autoComplete="name" placeholder="Your name" maxLength={80} aria-invalid={Boolean(err.name) || undefined} /></Field>
          <Field label="Work email" htmlFor="in-email" help="From your invite."><Input id="in-email" value={i.email} readOnly className="text-muted" /></Field>
          <PasswordField id="in-password" meter autoComplete="new-password" placeholder="12+ characters" error={err.password} />
          <div>
            <Checkbox checked={terms} onChange={(e) => setTerms(e.target.checked)} label={<>I agree to the <Link href="/legal/terms" target="_blank" className="underline underline-offset-2">Terms</Link> and the <Link href="/legal/privacy" target="_blank" className="underline underline-offset-2">Privacy Policy</Link>.</>} />
            {err.terms && <p role="alert" className="mt-1.5 text-[0.82rem] text-bad">{err.terms}</p>}
          </div>
        </>
      )}
      <Submit pending={pending} pendingText="Joining…">{i.existingAccount ? "Accept and join" : "Create account and join"}</Submit>
      {i.existingAccount && <ButtonLink href="/" variant="outline" className="w-full">Decline</ButtonLink>}
    </form>
  );
}
