"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { OtpInput } from "./otp-input";

export interface VerifyEmailFormProps {
  /** Resolve on success; throw an Error to show its message and clear the code. */
  onVerify: (code: string) => Promise<void> | void;
  onResend?: () => Promise<void> | void;
  length?: number;
  /** Seconds before "Resend" can be used again. */
  resendCooldown?: number;
  className?: string;
}

export function VerifyEmailForm({ onVerify, onResend, length = 6, resendCooldown = 30, className }: VerifyEmailFormProps) {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const verify = async (c: string) => {
    if (loading || c.length !== length) return;
    setError(null);
    setLoading(true);
    try {
      await onVerify(c);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invalid code. Please try again.");
      setCode("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      className={cn("flex w-full flex-col gap-6", className)}
      onSubmit={(e) => {
        e.preventDefault();
        verify(code);
      }}
    >
      <div>
        <OtpInput
          length={length}
          value={code}
          onValueChange={(v) => {
            setCode(v);
            if (error) setError(null);
          }}
          onComplete={verify}
          error={!!error}
          disabled={loading}
          autoFocus
        />
        {error && (
          <p role="alert" className="pt-3 text-center text-xs font-medium text-content-error">
            {error}
          </p>
        )}
      </div>
      <Button type="submit" text={loading ? "Verifying..." : "Continue"} loading={loading} disabled={code.length < length} />
      {onResend && (
        <p className="text-center text-sm text-content-subtle">
          Didn&apos;t receive a code?{" "}
          <button
            type="button"
            disabled={cooldown > 0 || resending}
            onClick={async () => {
              setResending(true);
              try {
                await onResend();
                setCooldown(resendCooldown);
              } finally {
                setResending(false);
              }
            }}
            className="rounded font-medium text-content-emphasis underline-offset-2 outline-none enabled:hover:underline focus-visible:ring-2 focus-visible:ring-border-emphasis disabled:text-content-muted"
          >
            {resending ? "Sending..." : cooldown > 0 ? `Resend in ${cooldown}s` : "Resend"}
          </button>
        </p>
      )}
    </form>
  );
}
