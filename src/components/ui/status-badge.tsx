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
  "flex gap-1.5 items-center max-w-fit max-h-fit rounded-full px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ring-1 ring-inset",
  {
    variants: {
      variant: {
        neutral: "bg-bg-subtle text-content-default ring-border-default",
        new: "bg-bg-info text-content-info ring-blue-200",
        success: "bg-brand-50 text-brand-800 ring-brand-200",
        pending: "bg-bg-attention text-content-attention ring-orange-200",
        warning: "bg-amber-50 text-amber-800 ring-amber-200",
        error: "bg-red-50 text-red-700 ring-red-200",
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
