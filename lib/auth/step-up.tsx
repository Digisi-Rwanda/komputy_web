"use client";
import { createContext, use, useRef, useState } from "react";
import { api, ApiError } from "@/lib/api/client";
import { Button } from "@/components/app/atoms/Button";
import { Field, Input } from "@/components/app/atoms/Field";
import { Modal } from "@/components/app/molecules/Overlays";

type Run = (fn: (token: string) => unknown, why?: string) => void;
const Ctx = createContext<Run | null>(null);

/** `run(fn)` asks for the password or a 6-8 digit authenticator code, POSTs /api/auth/step-up, then calls fn(token). */
export function StepUpProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [why, setWhy] = useState<string>();
  const [secret, setSecret] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const next = useRef<((token: string) => unknown) | null>(null);
  const close = () => { setOpen(false); setSecret(""); setError(undefined); next.current = null; };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const v = secret.trim();
    if (!v) return;
    setBusy(true);
    try {
      const { token } = await api.post<{ token: string }>("/api/auth/step-up", /^\d{6,8}$/.test(v) ? { code: v } : { password: v });
      const fn = next.current;
      close();
      await fn?.(token);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "We couldn't confirm it's you. Try again.");
    } finally {
      setBusy(false);
    }
  };
  const run: Run = (fn, w) => { next.current = fn; setWhy(w); setOpen(true); };
  return (
    <Ctx value={run}>
      {children}
      <Modal open={open} onOpenChange={(o) => !o && close()} title="Confirm it’s you" description={why ?? "Enter your password or a 6-digit authenticator code to continue."}>
        <form onSubmit={submit} className="grid gap-4">
          <Field label="Password or code" id="step-up" error={error}>
            <Input id="step-up" type="password" autoFocus autoComplete="current-password" value={secret} onChange={(e) => setSecret(e.target.value)} aria-invalid={!!error} />
          </Field>
          <div className="flex justify-end gap-2">
            <Button onClick={close}>Cancel</Button>
            <Button type="submit" variant="primary" loading={busy} disabled={!secret.trim()}>Confirm</Button>
          </div>
        </form>
      </Modal>
    </Ctx>
  );
}

export function useStepUp() {
  const run = use(Ctx);
  if (!run) throw new Error("useStepUp must be used inside StepUpProvider");
  return run;
}
