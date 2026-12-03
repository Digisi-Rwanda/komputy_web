"use client";

import { cn } from "@/lib/utils";
import { PropsWithChildren, ReactNode } from "react";

export type EmptyStateProps = PropsWithChildren<{
  icon: React.ElementType;
  title: string;
  description?: ReactNode;
  learnMore?: string;
  className?: string;
}>;

export function EmptyState({
  icon: Icon,
  title,
  description,
  learnMore,
  children,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-y-4",
        className,
      )}
    >
      <div className="flex size-16 items-center justify-center rounded-full bg-mint-100 text-brand-800">
        <Icon className="size-6" />
      </div>
      <p className="text-center font-display text-lg font-medium tracking-tight text-content-emphasis">
        {title}
      </p>
      {description && (
        <p className="max-w-sm text-balance text-center text-sm text-content-subtle">
          {description}{" "}
          {learnMore && (
            <a
              href={learnMore}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-sm underline underline-offset-2 outline-none hover:text-content-emphasis focus-visible:ring-2 focus-visible:ring-border-emphasis"
            >
              Learn more ↗
            </a>
          )}
        </p>
      )}
      {children}
    </div>
  );
}
