"use client";

import { useState } from "react";
import { ModalFooter, ModalHeader, ModalShell } from "@/components/blocks/modals/modal-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useStepUp } from "@/lib/auth/auth";

/** Re-auth for step-up routes: password (or MFA code) → short-lived token passed to onToken. */
export function StepUpModal({ open, onOpenChange, title = "Confirm it's you", onToken }: { open: boolean; onOpenChange: (v: boolean) => void; title?: string; onToken: (token: string) => void }) {
  const [pw, setPw] = useState("");
  const m = useStepUp();
  const close = (v: boolean) => { onOpenChange(v); if (!v) { setPw(""); m.reset(); } };
  return (
    <ModalShell open={open} onOpenChange={close}>
      <form onSubmit={(e) => { e.preventDefault(); m.mutate(/^\d{6}$/.test(pw) ? { code: pw } : { password: pw }, { onSuccess: (r) => { close(false); onToken(r.token); } }); }}>
        <ModalHeader title={title} />
        <div className="text-content-default flex flex-col gap-2 px-4 py-6 text-sm sm:px-6">
          <label className="text-content-emphasis flex flex-col gap-1.5 font-medium">Your password or authenticator code<Input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" autoFocus /></label>
          {m.error && <p className="text-sm text-red-600">{m.error.message}</p>}
        </div>
        <ModalFooter>
          <Button type="button" variant="secondary" className="h-8 w-fit px-3" text="Cancel" onClick={() => close(false)} />
          <Button type="submit" className="h-8 w-fit px-3" text="Confirm" disabled={!pw} loading={m.isPending} />
        </ModalFooter>
      </form>
    </ModalShell>
  );
}
