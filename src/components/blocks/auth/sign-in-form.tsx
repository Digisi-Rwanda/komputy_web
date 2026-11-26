"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { AuthMethodsSeparator } from "./auth-layout";
import { OAuthButtons, type OAuthProvider } from "./oauth-buttons";

export type SignInValues = { email: string; password?: string };

export interface SignInFormProps {
  /** Resolve to finish, throw/reject an Error to show its message. */
  onSubmit: (values: SignInValues) => Promise<void> | void;
  onOAuth?: (providerId: string) => Promise<void> | void;
  providers?: OAuthProvider[];
  /** Ask for a password; otherwise the form is passwordless (magic link). */
  withPassword?: boolean;
  /** Slot rendered next to the password label, e.g. a "Forgot password?" link. */
  forgotPasswordLink?: ReactNode;
  defaultEmail?: string;
  submitText?: string;
  className?: string;
}

export function SignInForm({
  onSubmit,
  onOAuth,
  providers,
  withPassword = true,
  forgotPasswordLink,
  defaultEmail = "",
  submitText,
  className,
}: SignInFormProps) {
  const id = useId();
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async (fn: () => Promise<void> | void) => {
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await run(() => onSubmit({ email, password: withPassword ? password : undefined }));
    setLoading(false);
  };

  const busy = loading || !!oauthLoading;

  return (
    <div className={cn("flex w-full flex-col gap-3", className)}>
      {onOAuth && (
        <>
          <OAuthButtons
            providers={providers}
            loadingProvider={oauthLoading}
            disabled={loading}
            onSelect={async (p) => {
              setOauthLoading(p);
              await run(() => onOAuth(p));
              setOauthLoading(null);
            }}
          />
          <AuthMethodsSeparator />
        </>
      )}
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate={false}>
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
            disabled={busy}
          />
        </div>
        {withPassword && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Label htmlFor={`${id}-password`}>Password</Label>
              {forgotPasswordLink && (
                <span className="text-xs text-content-subtle [&_a]:rounded hover:[&_a]:text-content-emphasis focus-visible:[&_a]:outline-none focus-visible:[&_a]:ring-2 focus-visible:[&_a]:ring-border-emphasis">
                  {forgotPasswordLink}
                </span>
              )}
            </div>
            <Input
              id={`${id}-password`}
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={busy}
            />
          </div>
        )}
        {error && (
          <p role="alert" className="text-sm text-content-error">
            {error}
          </p>
        )}
        <Button type="submit" text={submitText ?? (withPassword ? "Log in" : "Continue with email")} loading={loading} disabled={!!oauthLoading} />
      </form>
    </div>
  );
}
