"use client";
import { useState } from "react";
import * as D from "@radix-ui/react-dialog";
import { Send, ShieldCheck, X } from "lucide-react";
import { Button } from "@/components/app/atoms/Button";
import { Input, Textarea } from "@/components/app/atoms/Field";
import { api } from "@/lib/api/client";
import { Modal, Overlay } from "@/components/app/molecules/Overlays";
import { Floating } from "@/components/app/atoms/Frame";
import { Avatar, Label } from "@/components/app/atoms/Misc";
import { OtpInput } from "@/components/app/atoms/Otp";

type Comment = { by: { name: string }; at: string; text: string };

/** P28 / P44-3: confirm it's you, then sign off. The sheet collects a 6-digit authenticator code (or the password when the
 *  user has no MFA, or chooses it), POSTs /api/auth/step-up for a short-lived token, and hands the token to `onSign`.
 *  Centred dialog from md up, bottom sheet below md (with the comment thread inside, since the side panel is far away on a phone). */
export function SignOffModal({ open, onOpenChange, runRef, signer, mfa, onSign, onReturn, comments, onComment }: { open: boolean; onOpenChange: (o: boolean) => void; runRef: string; signer: string; mfa: boolean; onSign: (token: string) => Promise<unknown>; onReturn?: () => void; comments: Comment[]; onComment: (t: string) => void }) {
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [usePassword, setUsePassword] = useState(!mfa);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const digits = code.replace(/\D/g, "");
  const reset = () => (setCode(""), setPassword(""), setError(null), setUsePassword(!mfa));
  const verify = async () => {
    if (usePassword ? !password : digits.length < 6) return setError(usePassword ? "Enter your password." : "Enter all 6 digits.");
    setBusy(true);
    setError(null);
    try {
      const { token } = await api.post<{ token: string }>("/api/auth/step-up", usePassword ? { password } : { code: digits }, { noRefresh: true });
      await onSign(token);
      reset();
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "We couldn't confirm it's you. Try again.");
      setCode("");
    } finally {
      setBusy(false);
    }
  };
  return (
    <D.Root open={open} onOpenChange={(o) => (o || reset(), onOpenChange(o))}>
      <D.Portal>
        <Overlay />
        <D.Content className="fixed inset-x-0 bottom-0 z-50 max-h-[92dvh] overflow-y-auto border-t border-line-2 bg-white outline-none motion-safe:animate-rise-in md:inset-x-auto md:top-1/2 md:bottom-auto md:left-1/2 md:w-[calc(100vw-2rem)] md:max-w-[460px] md:-translate-1/2 md:overflow-visible md:border-t-0 md:bg-transparent md:motion-safe:animate-pop-in">
          <Floating className="border-0 p-5 md:border">
            <span aria-hidden className="mx-auto mb-3 block h-1 w-10 bg-line-2 md:hidden" />
            <div className="flex items-start gap-3">
              <ShieldCheck aria-hidden strokeWidth={1.5} className="size-7 shrink-0 text-blue max-md:hidden" />
              <div className="min-w-0 flex-1">
                <D.Title className="font-ui text-base font-medium text-ink"><span className="md:hidden">Review {runRef}</span><span className="max-md:hidden">Confirm it&apos;s you to sign off {runRef}</span></D.Title>
                <D.Description className="mt-1 font-ui text-sm text-body max-md:hidden">{usePassword ? "Enter your password. Sign-off requires a fresh check." : "Enter the 6-digit code from your authenticator app. Sign-off requires a fresh check."}</D.Description>
              </div>
              <D.Close aria-label="Close" className="grid size-8 place-items-center border border-line-2 hover:border-ink focus-visible:outline-2 focus-visible:outline-blue md:hidden"><X strokeWidth={1.5} className="size-4" /></D.Close>
            </div>

            <section aria-label="Comments" className="mt-4 md:hidden">
              <Label as="h3">Comments · {comments.length}</Label>
              {comments.length > 0 && (
                <ul className="mt-2 max-h-48 overflow-y-auto border border-line">
                  {comments.map((c, i) => (
                    <li key={i} className="flex gap-2.5 border-b border-line p-3 font-ui text-sm last:border-b-0">
                      <Avatar name={c.by.name} size={28} tone="blue" />
                      <div className="min-w-0 flex-1"><p className="flex justify-between gap-2 text-ink">{c.by.name}<span className="font-mono text-[0.7rem] text-subtle">{c.at}</span></p><p className="break-words text-body">{c.text}</p></div>
                    </li>
                  ))}
                </ul>
              )}
              <CommentBox onAdd={onComment} compact />
            </section>

            <form className="mt-5" onSubmit={(e) => (e.preventDefault(), void verify())} noValidate>
              <Label as="h3" className="md:hidden">Confirm it&apos;s you</Label>
              <p className="mt-1 mb-3 font-ui text-sm text-body md:hidden">{usePassword ? "Enter your password." : "Enter the 6-digit code from your authenticator app."}</p>
              {usePassword ? (
                <>
                  <label htmlFor="signoff-password" className="sr-only">Password</label>
                  <Input id="signoff-password" type="password" autoComplete="current-password" autoFocus value={password} onChange={(e) => (setPassword(e.target.value), setError(null))} aria-invalid={!!error} aria-describedby="signoff-err" />
                </>
              ) : (
                <OtpInput value={code} onChange={(v) => (setCode(v), setError(null))} invalid={!!error} label="6-digit authenticator code" className="justify-between [&>input]:h-14 [&>input]:w-auto [&>input]:min-w-0 [&>input]:flex-1 [&>input]:text-2xl" />
              )}
              <p id="signoff-err" role="alert" className="mt-2 min-h-5 font-ui text-xs text-bad">{error}</p>
              {mfa && (
                <button type="button" onClick={() => (setUsePassword((u) => !u), setError(null))} className="font-mono text-[0.7rem] tracking-[0.05em] text-blue uppercase hover:underline focus-visible:outline-2 focus-visible:outline-blue">
                  {usePassword ? "Use my authenticator code" : "Use my password instead"}
                </button>
              )}
              <div className="mt-5 grid gap-2 md:grid-cols-2">
                <Button onClick={() => onOpenChange(false)} className="justify-center max-md:hidden">Cancel</Button>
                {onReturn && <Button onClick={onReturn} className="justify-center border-blue text-blue md:hidden">Return with comments</Button>}
                <Button type="submit" variant="primary" loading={busy} className="justify-center" disabled={busy}><span className="max-md:hidden">Verify &amp; sign off</span><span className="md:hidden">Sign off</span></Button>
              </div>
              <p className="mt-4 border-t border-line pt-3 text-center font-mono text-[0.64rem] tracking-[0.05em] text-body uppercase">Signing as {signer} · Reviewer · recorded in the audit trail</p>
            </form>
          </Floating>
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}

export function CommentBox({ onAdd, compact, busy }: { onAdd: (t: string) => unknown; compact?: boolean; busy?: boolean }) {
  const [t, setT] = useState("");
  const id = compact ? "comment-sheet" : "comment";
  return (
    <form className="mt-3" onSubmit={async (e) => { e.preventDefault(); if (!t.trim()) return; try { await onAdd(t.trim()); setT(""); } catch { /* the caller toasts; keep the draft */ } }}>
      <label htmlFor={id} className="sr-only">Add a comment</label>
      <Textarea id={id} rows={2} value={t} onChange={(e) => setT(e.target.value)} maxLength={2000} placeholder="Add a comment…" />
      <div className="mt-2 flex justify-end">
        <Button type="submit" size="sm" variant="primary" loading={busy} disabledReason={t.trim() ? undefined : "Write a comment first"}>Comment <Send strokeWidth={1.5} className="size-3" /></Button>
      </div>
    </form>
  );
}

/** Return with comments: a note is required so the preparer knows what to fix. */
export function ReturnModal({ open, onOpenChange, onReturn, busy }: { open: boolean; onOpenChange: (o: boolean) => void; onReturn: (note: string) => unknown; busy?: boolean }) {
  const [note, setNote] = useState("");
  const [touched, setTouched] = useState(false);
  const bad = note.trim().length < 3; // server Required: min 3
  return (
    <Modal open={open} onOpenChange={onOpenChange} width={460} title="Return with comments" description="The preparer gets an email and an in-app task. The run unlocks for edits.">
      <form className="mt-4" onSubmit={(e) => { e.preventDefault(); setTouched(true); if (!bad) onReturn(note.trim()); }} noValidate>
        <label htmlFor="return-note" className="font-mono text-[0.66rem] tracking-[0.05em] text-body uppercase">What needs to change</label>
        <Textarea id="return-note" className="mt-1.5" maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} aria-invalid={touched && bad} aria-describedby="return-err" placeholder="e.g. Re-check the SME collateral values before I sign off." />
        <p id="return-err" role="alert" className="mt-1.5 min-h-5 font-ui text-xs text-bad">{touched && bad ? "Write at least 3 characters." : ""}</p>
        <div className="mt-3 flex justify-end gap-2">
          <Button onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="submit" variant="danger" loading={busy}>Return run</Button>
        </div>
      </form>
    </Modal>
  );
}
