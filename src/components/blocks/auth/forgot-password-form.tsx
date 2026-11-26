"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EnvelopeCheck } from "@/components/icons/nucleo/envelope-check";
import { useId, useState, type ReactNode } from "react";

export interface ForgotPasswordFormProps {
  /** Resolve when the reset email is sent; throw an Error to show its message. */
  onSubmit: (email: string) => Promise<void> | void;
  defaultEmail?: string;
  /** Rendered under the success message, e.g. a "Back to log in" link. */
  successAction?: ReactNode;
  className?: string;
}

export function ForgotPasswordForm({ onSubmit, defaultEmail = "", successAction, className }: ForgotPasswordFormProps) {
  const id = useId();
  const [email, setEmail] = useState(defaultEmail);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  if (sent)
    return (
      <div className={cn("flex w-full animate-fade-in flex-col items-center gap-3 text-center", className)} role="status">
        <div className="flex size-12 items-center justify-center rounded-full border border-border-subtle bg-bg-muted">
          <EnvelopeCheck className="size-5 text-content-emphasis" aria-hidden />
        </div>
        <h2 className="text-base font-semibold text-content-emphasis">Check your inbox</h2>
        <p className="text-sm text-content-subtle">
          If an account exists for <span className="font-medium text-content-emphasis">{email}</span>, you&apos;ll get a link to
          reset your password.
        </p>
        {successAction && <div className="mt-2 w-full">{successAction}</div>}
      </div>
    );

  return (
    <form
      className={cn("flex w-full flex-col gap-4", className)}
      onSubmit={async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);
        try {
          await onSubmit(email);
          setSent(true);
        } catch (err) {
          setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
        } finally {
          setLoading(false);
        }
      }}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-email`}>Email</Label>
        <Input
          id={`${id}-email`}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={loading}
        />
      </div>
      {error && (
        <p role="alert" className="text-sm text-content-error">
          {error}
        </p>
      )}
      <Button type="submit" text="Send reset link" loading={loading} />
    </form>
  );
}
