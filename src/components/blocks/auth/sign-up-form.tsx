"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DEFAULT_PASSWORD_REQUIREMENTS,
  PasswordRequirements,
  type PasswordRequirement,
} from "@/components/blocks/shared/password-requirements";
import { useId, useState, type FormEvent } from "react";
import { AuthMethodsSeparator } from "./auth-layout";
import { OAuthButtons, type OAuthProvider } from "./oauth-buttons";

export type SignUpValues = { name: string; email: string; password: string };

export interface SignUpFormProps {
  /** Resolve to finish, throw an Error to show its message. */
  onSubmit: (values: SignUpValues) => Promise<void> | void;
  onOAuth?: (providerId: string) => Promise<void> | void;
  providers?: OAuthProvider[];
  requirements?: PasswordRequirement[];
  className?: string;
}

export function SignUpForm({
  onSubmit,
  onOAuth,
  providers,
  requirements = DEFAULT_PASSWORD_REQUIREMENTS,
  className,
}: SignUpFormProps) {
  const id = useId();
  const [values, setValues] = useState<SignUpValues>({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempted, setAttempted] = useState(false);

  const field = (k: keyof SignUpValues) => ({
    id: `${id}-${k}`,
    value: values[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setValues((v) => ({ ...v, [k]: e.target.value })),
    disabled: loading || !!oauthLoading,
    required: true,
  });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setAttempted(true);
    if (!requirements.every((r) => r.test(values.password))) return;
    setError(null);
    setLoading(true);
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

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
              try {
                await onOAuth(p);
              } finally {
                setOauthLoading(null);
              }
            }}
          />
          <AuthMethodsSeparator />
        </>
      )}
      <form onSubmit={submit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-name`}>Name</Label>
          <Input {...field("name")} autoComplete="name" placeholder="Ada Lovelace" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-email`}>Email</Label>
          <Input {...field("email")} type="email" autoComplete="email" placeholder="ada@example.com" />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-password`}>Password</Label>
          <Input {...field("password")} type="password" autoComplete="new-password" aria-describedby={`${id}-reqs`} />
          <PasswordRequirements
            id={`${id}-reqs`}
            password={values.password}
            requirements={requirements}
            showErrors={attempted}
          />
        </div>
        {error && (
          <p role="alert" className="text-sm text-content-error">
            {error}
          </p>
        )}
        <Button type="submit" text="Create account" loading={loading} disabled={!!oauthLoading} />
      </form>
    </div>
  );
}
