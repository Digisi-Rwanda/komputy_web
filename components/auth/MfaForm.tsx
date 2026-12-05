"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useRef, useState, type ClipboardEvent, type FormEvent, type KeyboardEvent } from "react";
import { Checkbox, Field, FormNotice, Input } from "@/components/atoms/Form";
import { call, go, MFA_KEY, msgOf, one, type SP } from "@/lib/auth/api";
import { cn } from "@/lib/cn";
import { authLink } from "./AuthShell";
import { Submit } from "./bits";

/** 6 digit boxes: type, backspace, arrows and paste of the whole code. */
function OtpBoxes({ value, onChange, onComplete, invalid, disabled }: { value: string; onChange: (v: string) => void; onComplete: (v: string) => void; invalid?: boolean; disabled?: boolean }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const set = (v: string, focus: number) => {
    const clean = v.replace(/\D/g, "").slice(0, 6);
    onChange(clean);
    refs.current[Math.min(focus, 5)]?.focus();
    if (clean.length === 6) onComplete(clean);
  };
  const onKey = (i: number) => (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !value[i] && i > 0) { e.preventDefault(); set(value.slice(0, i - 1) + value.slice(i), i - 1); }
    if (e.key === "ArrowLeft") refs.current[i - 1]?.focus();
    if (e.key === "ArrowRight") refs.current[i + 1]?.focus();
  };
  const onPaste = (e: ClipboardEvent) => { e.preventDefault(); const d = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6); set(d, d.length); };
  return (
    <div role="group" aria-label="6 digit authenticator code" className="grid grid-cols-6 gap-2 sm:gap-3">
      {Array.from({ length: 6 }, (_, i) => (
        <input key={i} ref={(el) => { refs.current[i] = el; }} inputMode="numeric" autoComplete={i === 0 ? "one-time-code" : "off"} maxLength={1} disabled={disabled}
          aria-label={`Digit ${i + 1}`} aria-invalid={invalid || undefined} value={value[i] ?? ""} onPaste={onPaste} onKeyDown={onKey(i)} onFocus={(e) => e.target.select()}
          onChange={(e) => { const d = e.target.value.replace(/\D/g, "").slice(-1); if (!d) return; set((value.slice(0, i) + d + value.slice(i + 1)).slice(0, 6), i + 1); }}
          className={cn("h-14 w-full border border-ink/25 bg-white text-center font-mono text-[1.4rem] text-ink transition-colors focus:border-blue focus:outline-none sm:h-16", invalid && "border-bad")} />
      ))}
    </div>
  );
}

export function MfaForm({ searchParams }: { searchParams: SP }) {
  const next = one(use(searchParams).next);
  const router = useRouter();
  const [backup, setBackup] = useState(false);
  const [code, setCode] = useState("");
  const [trust, setTrust] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const verify = async (value: string) => {
    setError(null);
    const ok = backup ? /^[A-Z0-9]{4}-?[A-Z0-9]{4}$/i.test(value.trim()) : /^\d{6}$/.test(value);
    if (!ok) { setError(backup ? "Enter a backup code like ABCD-1234." : "Enter the 6 digit code from your app."); return; }
    const challenge = sessionStorage.getItem(MFA_KEY);
    if (!challenge) { setError("This sign-in attempt expired. Sign in again to get a new code request."); return; }
    setPending(true);
    try {
      const r = await call<{ next: string }>("/api/auth/mfa/verify", { body: { challenge, code: value.trim(), mode: backup ? "backup" : "totp", trust } });
      sessionStorage.removeItem(MFA_KEY);
      go(r.next || next, router.push);
    } catch (e) {
      setPending(false);
      setError(msgOf(e));
      setCode("");
    }
  };
  const submit = (e: FormEvent) => { e.preventDefault(); void verify(code); };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      {error && <FormNotice>{error}{error.includes("expired") && <> <Link href="/sign-in" className={authLink}>Sign in again</Link></>}</FormNotice>}
      {backup ? (
        <Field label="Backup code" htmlFor="mfa-backup" help="Each backup code works once.">
          <Input id="mfa-backup" value={code} onChange={(e) => setCode(e.target.value)} placeholder="XXXX-XXXX" autoComplete="one-time-code" className="font-mono uppercase" autoFocus />
        </Field>
      ) : (
        <OtpBoxes value={code} onChange={setCode} onComplete={(v) => void verify(v)} invalid={Boolean(error)} disabled={pending} />
      )}
      <Checkbox checked={trust} onChange={(e) => setTrust(e.target.checked)} label="Trust this device for 30 days" />
      <Submit pending={pending} pendingText="Verifying…">Verify</Submit>
      <p className="flex flex-wrap justify-center gap-x-3 gap-y-1 font-mono text-[0.75rem] uppercase">
        <button type="button" onClick={() => { setBackup((v) => !v); setCode(""); setError(null); }} className={`uppercase ${authLink}`}>{backup ? "Use authenticator app" : "Use a backup code"}</button>
        <span aria-hidden className="text-mark">/</span>
        <Link href="/sign-in" className={authLink}>Sign in as someone else</Link>
      </p>
    </form>
  );
}
