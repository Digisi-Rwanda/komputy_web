"use client";

import { CheckCircle2 } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api/client";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Waitlist email form: stores the request through the public waitlist endpoint. */
export function InterestForm({
  serviceId,
  serviceName,
  successText,
  submitLabel = "Join the waitlist",
}: {
  serviceId: string;
  serviceName: string;
  successText: string;
  submitLabel?: string;
}) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [error, setError] = useState(false);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!EMAIL.test(email.trim())) return setError(true);
    setBusy(true);
    try {
      await api.post("/access-requests/public/waitlist", { email: email.trim(), service: serviceId });
      setDone(true);
      toast.success(successText);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not join the waitlist. Try again.");
    } finally {
      setBusy(false);
    }
  }

  if (done)
    return (
      <div role="status" className="animate-slide-up-fade mx-auto flex max-w-md flex-col items-center gap-3 rounded-2xl bg-mint-50 p-6 ring-1 ring-brand-600/15 text-center">
        <CheckCircle2 aria-hidden className="size-10 text-brand-600" />
        <p className="text-lg font-medium text-navy-900">{successText}</p>
        <p className="text-sm text-navy-600">We&apos;ll write to <span className="font-medium text-navy-900">{email}</span> when {serviceName} opens.</p>
      </div>
    );

  return (
    <form noValidate onSubmit={submit} data-service={serviceId} className="mx-auto flex max-w-md flex-col gap-2">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor={`${id}-email`} className="sr-only">Work email</label>
        <input
          id={`${id}-email`}
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          value={email}
          aria-invalid={error}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(e) => { setEmail(e.target.value); setError(false); }}
          className="h-11 min-w-0 flex-1 rounded-xl border border-navy-200 bg-pure-white px-3.5 text-sm text-navy-900 placeholder-navy-300 transition-colors focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100"
        />
        <button type="submit" disabled={busy} className="h-11 whitespace-nowrap rounded-xl bg-navy-900 px-5 text-sm font-medium text-pure-white transition-all hover:bg-navy-800 hover:ring-4 hover:ring-brand-200 disabled:cursor-wait disabled:opacity-60">
          {submitLabel}
        </button>
      </div>
      {error && <p id={`${id}-error`} role="alert" className="text-xs text-red-600">Enter a valid email address.</p>}
    </form>
  );
}
