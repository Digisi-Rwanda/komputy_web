import { cn } from "@/lib/utils";
import type { HTMLAttributes, ReactNode } from "react";

export interface AuthLayoutProps extends HTMLAttributes<HTMLDivElement> {
  /** Shown above the form (logo / wordmark). */
  logo?: ReactNode;
  /** Pinned to the bottom, e.g. terms links. */
  footer?: ReactNode;
}

/** Full-height page that vertically centers an auth form with a footer slot. */
export function AuthLayout({ logo, footer, className, children, ...props }: AuthLayoutProps) {
  return (
    <div
      className={cn("flex min-h-[100dvh] w-full flex-col items-center bg-bg-default px-4", className)}
      {...props}
    >
      <div className="h-16 grow basis-0" />
      <main className="flex w-full max-w-sm flex-col items-center py-8">
        {logo && <div className="mb-8">{logo}</div>}
        {children}
      </main>
      <div className="flex grow basis-0 flex-col justify-end">
        {footer && <div className="px-4 py-8 text-center text-xs font-medium text-content-subtle">{footer}</div>}
      </div>
    </div>
  );
}

export function AuthHeader({ title, description, className }: { title: ReactNode; description?: ReactNode; className?: string }) {
  return (
    <div className={cn("mb-8 text-center", className)}>
      <h1 className="text-xl font-semibold text-content-emphasis">{title}</h1>
      {description && <p className="mt-2 text-pretty text-sm text-content-subtle">{description}</p>}
    </div>
  );
}

export function AuthMethodsSeparator({ label = "or" }: { label?: string }) {
  return (
    <div className="my-1 flex items-center gap-3" role="separator">
      <div className="h-px grow bg-border-subtle" />
      <span className="text-xs font-medium uppercase text-content-muted">{label}</span>
      <div className="h-px grow bg-border-subtle" />
    </div>
  );
}

/** Small centered line under a form, e.g. "Don't have an account? Sign up". */
export function AuthFooterLink({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "mt-6 text-center text-sm text-content-subtle [&_a]:rounded [&_a]:font-medium [&_a]:text-content-emphasis [&_a]:underline-offset-2 hover:[&_a]:underline focus-visible:[&_a]:outline-none focus-visible:[&_a]:ring-2 focus-visible:[&_a]:ring-border-emphasis",
        className,
      )}
    >
      {children}
    </p>
  );
}
