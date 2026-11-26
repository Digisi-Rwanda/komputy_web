"use client";

import { CheckCircle2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Waitlist email form. No backend yet: validates and shows the success state. */
export function InterestForm({ serviceId, serviceName, successText }: { serviceId: string; serviceName: string; successText: string }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState(false);
  const [done, setDone] = useState(false);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!EMAIL.test(email.trim())) return setError(true);
    setDone(true);
    toast.success(successText);
  }

  if (done)
    return (
      <div role="status" className="animate-slide-up-fade mx-auto flex max-w-md flex-col items-center gap-3 rounded-xl border border-neutral-200 bg-white p-8 text-center">
        <CheckCircle2 aria-hidden className="size-10 text-green-600" />
        <p className="text-lg font-medium text-neutral-900">{successText}</p>
        <p className="text-sm text-neutral-500">We&apos;ll write to <span className="text-neutral-900">{email}</span> when {serviceName} opens.</p>
      </div>
    );

  return (
    <form noValidate onSubmit={submit} data-service={serviceId} className="mx-auto flex max-w-md flex-col gap-2">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="interest-email" className="sr-only">Work email</label>
        <input
          id="interest-email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          value={email}
          aria-invalid={error}
          aria-describedby={error ? "interest-error" : undefined}
          onChange={(e) => { setEmail(e.target.value); setError(false); }}
          className="h-10 flex-1 rounded-lg border border-neutral-300 bg-white px-3 text-sm text-neutral-900 placeholder-neutral-400 focus:border-neutral-500 focus:outline-none focus:ring-0"
        />
        <button type="submit" className="h-10 whitespace-nowrap rounded-lg border border-black bg-black px-5 text-sm font-medium text-white transition-all hover:bg-neutral-800 hover:ring-4 hover:ring-neutral-200">
          Join the waitlist
        </button>
      </div>
      {error && <p id="interest-error" role="alert" className="text-xs text-red-600">Enter a valid email address.</p>}
    </form>
  );
}
