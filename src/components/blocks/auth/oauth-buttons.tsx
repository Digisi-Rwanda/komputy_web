"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Github } from "@/components/icons/github";
import { Google } from "@/components/icons/google";
import type { ReactNode } from "react";

export type OAuthProvider = { id: string; name: string; icon: ReactNode };

export const DEFAULT_OAUTH_PROVIDERS: OAuthProvider[] = [
  { id: "google", name: "Google", icon: <Google className="size-4" /> },
  { id: "github", name: "GitHub", icon: <Github className="size-4 text-content-emphasis" /> },
];

export interface OAuthButtonsProps {
  providers?: OAuthProvider[];
  onSelect: (providerId: string) => void;
  /** Provider currently redirecting; shows a spinner and disables the rest. */
  loadingProvider?: string | null;
  disabled?: boolean;
  className?: string;
}

export function OAuthButtons({
  providers = DEFAULT_OAUTH_PROVIDERS,
  onSelect,
  loadingProvider,
  disabled,
  className,
}: OAuthButtonsProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {providers.map((p) => (
        <Button
          key={p.id}
          variant="secondary"
          text={`Continue with ${p.name}`}
          icon={p.icon}
          loading={loadingProvider === p.id}
          disabled={disabled || (!!loadingProvider && loadingProvider !== p.id)}
          onClick={() => onSelect(p.id)}
        />
      ))}
    </div>
  );
}
