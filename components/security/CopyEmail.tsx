"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";

/** Mono email with a copy-to-clipboard button. */
export function CopyEmail({ email }: { email: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(email).catch(() => {});
    setDone(true);
    setTimeout(() => setDone(false), 1600);
  };
  return (
    <div className="flex flex-wrap items-center gap-4">
      <a href={`mailto:${email}`} className="font-mono text-[1rem] text-ink underline-offset-4 hover:text-blue hover:underline">{email}</a>
      <button type="button" onClick={copy} className="inline-flex h-11 items-center gap-2 border border-ink px-4 font-mono text-tag uppercase transition-colors hover:bg-ink hover:text-on-ink">
        {done ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
        <span aria-live="polite">{done ? "Copied" : "Copy"}</span>
      </button>
    </div>
  );
}
