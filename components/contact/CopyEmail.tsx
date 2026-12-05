"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        } catch {
          /* clipboard blocked: the address is still visible and selectable */
        }
      }}
      title={`Copy ${email}`}
      className="inline-flex h-11 shrink-0 items-center gap-1.5 border px-3 font-mono text-[0.7rem] uppercase border-line text-muted transition-colors hover:border-blue hover:text-blue focus-visible:outline-2 focus-visible:outline-blue"
    >
      {copied ? <Check className="size-3.5 text-ok" aria-hidden /> : <Copy className="size-3.5" aria-hidden strokeWidth={1.75} />}
      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}
