"use client";

import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import type { LucideIcon } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import { CircleCheck } from "@/components/icons/nucleo/circle-check";
import { CircleHalfDottedCheck } from "@/components/icons/nucleo/circle-half-dotted-check";
import { CircleHalfDottedClock } from "@/components/icons/nucleo/circle-half-dotted-clock";
import { CircleInfo } from "@/components/icons/nucleo/circle-info";
import { CircleWarning } from "@/components/icons/nucleo/circle-warning";

type Icon = LucideIcon | ComponentType<SVGProps<SVGSVGElement>>;
import { DynamicTooltipWrapper } from "@/components/ui/tooltip";

const statusBadgeVariants = cva(
  "flex gap-1.5 items-center max-w-fit max-h-fit rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap",
  {
    variants: {
      variant: {
        neutral: "bg-bg-emphasis/60 text-content-default",
        new: "bg-bg-info text-content-info",
        success: "bg-bg-success text-content-success",
        pending: "bg-bg-attention text-content-attention",
        warning: "bg-bg-warning text-content-warning",
        error: "bg-bg-error text-content-error",
      },
      size: {
        sm: "px-1.5 py-0.5",
        md: "px-2 py-1",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

export { statusBadgeVariants };
export type StatusBadgeVariant = VariantProps<typeof statusBadgeVariants>;

const defaultIcons = {
  neutral: CircleInfo,
  new: CircleHalfDottedCheck,
  success: CircleCheck,
  pending: CircleHalfDottedClock,
  warning: CircleWarning,
  error: CircleWarning,
};

interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    StatusBadgeVariant {
  icon?: Icon | null;
  tooltip?: string | React.ReactNode;
}

export function StatusBadge({
  className,
  variant,
  size,
  icon,
  tooltip,
  children,
  ...props
}: BadgeProps) {
  const Icon =
    icon !== null ? icon ?? defaultIcons[variant ?? "neutral"] : null;

  return (
    <DynamicTooltipWrapper
      tooltipProps={tooltip ? { content: tooltip } : undefined}
    >
      <span
        className={cn(
          statusBadgeVariants({ variant, size }),
          tooltip && "cursor-help",
          className,
        )}
        {...props}
      >
        {Icon && <Icon className="h-3 w-3 shrink-0" />}
        {children}
      </span>
    </DynamicTooltipWrapper>
  );
}
