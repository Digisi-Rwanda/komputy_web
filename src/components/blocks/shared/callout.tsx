import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { CircleCheck } from "@/components/icons/nucleo/circle-check";
import { CircleInfo } from "@/components/icons/nucleo/circle-info";
import { TriangleWarning } from "@/components/icons/nucleo/triangle-warning";
import { forwardRef, type HTMLAttributes, type ReactNode } from "react";

export const calloutVariants = cva(
  "flex items-start gap-2.5 rounded-2xl border text-sm",
  {
    variants: {
      variant: {
        neutral: "border-border-subtle bg-bg-muted text-content-default",
        info: "border-content-info/20 bg-bg-info text-content-emphasis",
        success: "border-content-success/20 bg-bg-success text-content-emphasis",
        warning: "border-content-attention/20 bg-bg-attention text-content-emphasis",
        error: "border-content-error/20 bg-bg-error text-content-emphasis",
      },
      size: {
        sm: "px-3 py-2",
        md: "px-4 py-3",
      },
    },
    defaultVariants: { variant: "neutral", size: "md" },
  },
);

const ICONS = {
  neutral: [CircleInfo, "text-content-subtle"],
  info: [CircleInfo, "text-content-info"],
  success: [CircleCheck, "text-content-success"],
  warning: [TriangleWarning, "text-content-attention"],
  error: [TriangleWarning, "text-content-error"],
} as const;

export interface CalloutProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "title">,
    VariantProps<typeof calloutVariants> {
  title?: ReactNode;
  /** Replace the default icon, or pass `null` to hide it. */
  icon?: ReactNode;
  /** Right-aligned slot, e.g. an action button. */
  action?: ReactNode;
}

export const Callout = forwardRef<HTMLDivElement, CalloutProps>(
  ({ variant, size, title, icon, action, className, children, ...props }, ref) => {
    const [Icon, iconClass] = ICONS[variant ?? "neutral"];
    const isAlert = variant === "error" || variant === "warning";
    return (
      <div
        ref={ref}
        role={isAlert ? "alert" : "status"}
        className={cn(calloutVariants({ variant, size }), className)}
        {...props}
      >
        {icon !== null && (
          <div className="flex h-5 shrink-0 items-center">
            {icon ?? <Icon className={cn("size-4", iconClass)} aria-hidden />}
          </div>
        )}
        <div className="min-w-0 flex-1 leading-5">
          {title && <p className="font-medium text-content-emphasis">{title}</p>}
          {children && (
            <div className={cn(title && "mt-0.5 text-content-default")}>
              {children}
            </div>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    );
  },
);
Callout.displayName = "Callout";
