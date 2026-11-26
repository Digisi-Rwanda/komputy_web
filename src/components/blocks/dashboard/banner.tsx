"use client";

import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import { forwardRef, useState, type HTMLAttributes, type ReactNode } from "react";

export const bannerVariants = cva(
  "relative flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border px-4 py-3 text-sm",
  {
    variants: {
      variant: {
        neutral: "border-border-subtle bg-bg-muted text-content-default",
        info: "border-blue-500/20 bg-bg-info text-content-info",
        warning: "border-amber-500/25 bg-bg-warning text-content-warning",
        error: "border-red-500/25 bg-bg-error text-content-error",
        upgrade:
          "border-transparent bg-bg-inverted text-content-inverted bg-[radial-gradient(120%_180%_at_100%_0%,rgba(99,102,241,0.45),transparent_55%)]",
      },
    },
    defaultVariants: { variant: "neutral" },
  },
);

export interface BannerProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "title">,
    VariantProps<typeof bannerVariants> {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Call-to-action, e.g. a Button. */
  action?: ReactNode;
  /** Shows a close button; the banner hides itself after calling this. */
  onDismiss?: () => void;
}

export const Banner = forwardRef<HTMLDivElement, BannerProps>(
  ({ variant, icon, title, description, action, onDismiss, className, ...props }, ref) => {
    const [hidden, setHidden] = useState(false);
    if (hidden) return null;
    return (
      <div
        ref={ref}
        role="status"
        className={cn(bannerVariants({ variant }), onDismiss && "pr-11", className)}
        {...props}
      >
        {icon && <span className="shrink-0 [&_svg]:size-4">{icon}</span>}
        <p className="min-w-0 flex-1 basis-56">
          <span className="font-medium">{title}</span>
          {description && <span className="opacity-80"> {description}</span>}
        </p>
        {action && <div className="shrink-0">{action}</div>}
        {onDismiss && (
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => {
              setHidden(true);
              onDismiss();
            }}
            className="absolute right-2.5 top-2.5 flex size-6 items-center justify-center rounded-md opacity-60 outline-none hover:opacity-100 focus-visible:ring-2 focus-visible:ring-current"
          >
            <X className="size-4" />
          </button>
        )}
      </div>
    );
  },
);
Banner.displayName = "Banner";
