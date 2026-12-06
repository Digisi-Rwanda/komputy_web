"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/atoms/Button";
import { Field, FormNotice, Input } from "@/components/atoms/Form";
import { apiFetch, ApiError } from "@/lib/api";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Waitlist signup. The API (WaitlistDto) takes only email + service, so that's all we ask for. */
export function WaitlistForm({ service, product }: { service: string; product: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState<string>();
  const [fieldError, setFieldError] = useState<string>();

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? "").trim();
    if (!EMAIL.test(email)) return setFieldError("Enter a valid work email.");
    setFieldError(undefined);
    setError(undefined);
    setState("busy");
    try {
      await apiFetch("/api/access-requests/public/waitlist", { body: { email, service, website: String(f.get("website") ?? "") } });
      setState("done");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
      setState("idle");
    }
  }

  if (state === "done")
    return (
      <div role="status" className="flex flex-col gap-4">
        <span className="inline-flex size-12 items-center justify-center bg-blue text-on-brand">
          <Check className="size-6" strokeWidth={1.75} aria-hidden />
        </span>
        <p className="font-display text-h3">You’re on the list.</p>
        <p className="max-w-[40ch] text-ink-2">We’ll email you when {product} opens for early access. Nothing else.</p>
      </div>
    );

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-8">
      {/* honeypot: bots fill it, people never see it */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] size-px opacity-0" />
      <Field label="Work email" htmlFor="wl-email" required error={fieldError}>
        <Input
          id="wl-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@institution.com"
          required
          aria-invalid={!!fieldError}
          aria-describedby={fieldError ? "wl-email-error" : undefined}
          onChange={() => fieldError && setFieldError(undefined)}
        />
      </Field>
      {error && <FormNotice>{error}</FormNotice>}
      <Button type="submit" variant="dark" disabled={state === "busy"} className="w-full">
        {state === "busy" ? "Joining…" : "Join the waitlist"}
        {state !== "busy" && <ArrowRight className="size-4" strokeWidth={1.75} aria-hidden />}
      </Button>
      <p className="text-center font-mono text-[0.7rem] uppercase text-muted">
        We’ll only email you about {product}. See our <Link href="/legal/privacy" className="text-blue underline-offset-4 hover:underline">privacy policy</Link>.
      </p>
    </form>
  );
}
