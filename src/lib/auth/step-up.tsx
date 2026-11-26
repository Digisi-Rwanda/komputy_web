"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ModalFooter,
  ModalHeader,
  ModalShell,
} from "@/components/blocks/modals/modal-shell";

/** Step-up: `run(fn)` asks for password or TOTP, POSTs /api/auth/step-up, then calls fn(token). Render `modal` once. */
export function useStepUp() {
  const [open, setOpen] = useState(false);
  const [secret, setSecret] = useState("");
  const [busy, setBusy] = useState(false);
  const next = useRef<((token: string) => unknown) | null>(null);
  const close = () => {
    setOpen(false);
    setSecret("");
    next.current = null;
  };
  const submit = async () => {
    setBusy(true);
    try {
      const v = secret.trim();
      // A 6-8 digit value is a TOTP code; anything else is the password.
      const { token } = await api.post<{ token: string }>(
        "/api/auth/step-up",
        /^\d{6,8}$/.test(v) ? { code: v } : { password: v },
      );
      const fn = next.current;
      close();
      await fn?.(token);
    } catch (e) {
      toast.error(
        e instanceof ApiError ? e.message : "Could not confirm it's you",
      );
    } finally {
      setBusy(false);
    }
  };
  const modal = (
    <ModalShell open={open} onOpenChange={(o) => !o && close()}>
      <ModalHeader title="Confirm it's you" />
      <form
        className="flex flex-col gap-3 px-4 py-6 text-sm sm:px-6"
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <p className="text-content-default">
          Enter your password or a 6 digit authenticator code to continue.
        </p>
        <Input
          autoFocus
          type="password"
          autoComplete="current-password"
          aria-label="Password or code"
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
        />
      </form>
      <ModalFooter>
        <Button
          variant="secondary"
          className="h-8 w-fit px-3"
          text="Cancel"
          onClick={close}
        />
        <Button
          className="h-8 w-fit px-3"
          text="Confirm"
          loading={busy}
          disabled={!secret.trim()}
          onClick={() => void submit()}
        />
      </ModalFooter>
    </ModalShell>
  );
  return {
    modal,
    run: (fn: (token: string) => unknown) => {
      next.current = fn;
      setOpen(true);
    },
  };
}
