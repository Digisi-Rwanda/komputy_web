"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { OtpInput } from "@/components/blocks/auth/otp-input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { useSession } from "@/lib/auth/session";
import { authLink, FormAlert } from "./auth-card";
import { MFA_KEY } from "./sign-in-form";
import { useVerifyMfa } from "@/lib/auth/auth";

/** Authenticator code (auto submits when complete), wrong code, backup code mode. */
export function MfaForm({ next }: { next?: string }) {
  const router = useRouter();
  const { signIn } = useSession();
  const m = useVerifyMfa();
  const [backup, setBackup] = useState(false);
  const [code, setCode] = useState("");
  const [trust, setTrust] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  const loading = m.isPending;

  const verify = (value: string) => {
    setError(null);
    const ok = backup ? /^[A-Z0-9]{4}-?[A-Z0-9]{4}$/i.test(value.trim()) : /^\d{6}$/.test(value);
    if (!ok) { setError(backup ? "Enter a backup code like ABCD-1234." : "Enter the 6 digit code."); return; }
    const challenge = sessionStorage.getItem(MFA_KEY);
    if (!challenge) { router.push("/sign-in?expired=1"); return; }
    m.mutate({ challenge, code: value.trim(), mode: backup ? "backup" : "totp", trust }, {
      onSuccess: async (r) => { sessionStorage.removeItem(MFA_KEY); await signIn(); router.push(r.next || (next?.startsWith("/") ? next : "/hub")); },
      onError: (e) => { setError(e.message); setCode(""); setTries((t) => t + 1); },
    });
  };
  const submit = (e: FormEvent) => { e.preventDefault(); void verify(code); };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      {error && <FormAlert>{error}</FormAlert>}
      {backup ? (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="mfa-backup" className="text-sm font-medium text-content-emphasis">Backup code</label>
          <Input id="mfa-backup" value={code} onChange={(e) => setCode(e.target.value)} placeholder="XXXX-XXXX" autoComplete="one-time-code" className="font-mono uppercase" autoFocus />
          <p className="text-xs text-content-subtle">Each backup code works once.</p>
        </div>
      ) : (
        <OtpInput key={tries} value={code} onValueChange={setCode} onComplete={(v) => void verify(v)} error={Boolean(error)} disabled={loading} autoFocus aria-label="6 digit authenticator code" />
      )}
      <label className="flex items-center gap-2 text-sm text-content-default">
        <Checkbox name="trust" checked={trust} onCheckedChange={(v) => setTrust(v === true)} className="data-[state=checked]:border-brand-600 data-[state=checked]:bg-brand-600" />Trust this device for 30 days
      </label>
      <Button type="submit" variant="brand" text="Verify" loading={loading} />
      <p className="flex flex-wrap justify-center gap-x-2 text-sm">
        <button type="button" onClick={() => { setBackup((v) => !v); setCode(""); setError(null); }} className={authLink}>{backup ? "Use your authenticator app" : "Use a backup code"}</button>
        <span aria-hidden className="text-content-muted">&middot;</span>
        <Link href="/sign-in" className={authLink}>Sign in as someone else</Link>
      </p>
    </form>
  );
}
