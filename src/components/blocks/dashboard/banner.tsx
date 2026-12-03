"use client";

import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { CircleAlert, Info, TriangleAlert, X } from "lucide-react";
import { forwardRef, useState, type HTMLAttributes, type ReactNode } from "react";

// Calm notice card (site language): white surface, hairline ring, a coloured edge and a round tinted icon tile.
export const bannerVariants = cva(
  "relative flex flex-wrap items-center gap-x-3 gap-y-1 overflow-hidden rounded-2xl py-2.5 pl-4 pr-4 text-[13px] ring-1 ring-inset before:absolute before:inset-y-0 before:left-0 before:w-1 sm:gap-y-2 sm:py-3 sm:pl-5 sm:text-sm",
  {
    variants: {
      variant: {
        neutral: "bg-bg-default text-content-default shadow-card ring-navy-900/5 before:bg-border-default",
        info: "bg-bg-default text-content-default shadow-card ring-navy-900/5 before:bg-blue-500 [&_[data-banner-action]]:text-content-info",
        warning: "bg-bg-default text-content-default shadow-card ring-navy-900/5 before:bg-amber-500 [&_[data-banner-action]]:text-content-warning",
        error: "bg-bg-default text-content-default shadow-card ring-navy-900/5 before:bg-red-500 [&_[data-banner-action]]:text-content-error",
        upgrade:
          "bg-bg-inverted text-content-inverted ring-transparent before:bg-brand-400 bg-[radial-gradient(120%_180%_at_100%_0%,rgba(20,184,166,0.35),transparent_55%)]",
      },
    },
    defaultVariants: { variant: "neutral" },
  },
);

const tile = {
  info: { Icon: Info, cls: "bg-bg-info text-content-info" },
  warning: { Icon: TriangleAlert, cls: "bg-bg-warning text-content-warning" },
  error: { Icon: CircleAlert, cls: "bg-bg-error text-content-error" },
} as const;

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
        {icon ? (
          <span className="shrink-0 [&_svg]:size-4">{icon}</span>
        ) : variant && variant in tile ? (
          (() => {
            const t = tile[variant as keyof typeof tile];
            return (
              <span aria-hidden className={cn("hidden size-8 shrink-0 items-center justify-center rounded-full sm:flex", t.cls)}>
                <t.Icon className="size-4" />
              </span>
            );
          })()
        ) : null}
        <p className="min-w-0 flex-1 basis-56">
          <span className={cn("font-semibold", variant !== "upgrade" && "text-content-emphasis")}>{title}</span>
          {description && <span className={variant === "upgrade" ? "opacity-80" : "text-content-subtle"}> {description}</span>}
        </p>
        {action && <div data-banner-action className="shrink-0 font-semibold">{action}</div>}
        {onDismiss && (
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => {
              setHidden(true);
              onDismiss();
            }}
            className="text-content-subtle hover:bg-bg-subtle hover:text-content-emphasis absolute right-2.5 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <X className="size-4" />
          </button>
        )}
      </div>
    );
  },
);
Banner.displayName = "Banner";
