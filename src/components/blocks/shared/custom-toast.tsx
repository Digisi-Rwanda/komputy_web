"use client";

import { cn } from "@/lib/utils";
import { CircleCheck } from "@/components/icons/nucleo/circle-check";
import { CircleInfo } from "@/components/icons/nucleo/circle-info";
import { TriangleWarning } from "@/components/icons/nucleo/triangle-warning";
import { Xmark } from "@/components/icons/nucleo/xmark";
import type { ReactNode } from "react";
import { toast, type ExternalToast } from "sonner";

type Variant = "success" | "error" | "info";

const ICONS = {
  success: [CircleCheck, "text-content-success"],
  error: [TriangleWarning, "text-content-error"],
  info: [CircleInfo, "text-content-info"],
} as const;

export interface CustomToastProps {
  variant?: Variant;
  title: ReactNode;
  description?: ReactNode;
  action?: { label: string; onClick: () => void };
  onDismiss?: () => void;
  className?: string;
}

/** The toast card itself: also renderable inline for previews. */
export function CustomToast({ variant = "info", title, description, action, onDismiss, className }: CustomToastProps) {
  const [Icon, iconClass] = ICONS[variant];
  return (
    <div
      className={cn(
        "flex w-full items-start gap-2.5 rounded-xl border border-border-subtle bg-bg-default p-3.5 text-sm shadow-[0_4px_12px_rgb(0_0_0/0.1)] sm:w-[356px]",
        className,
      )}
    >
      <Icon className={cn("mt-px size-4 shrink-0", iconClass)} aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="font-medium text-content-emphasis">{title}</p>
        {description && <p className="mt-0.5 text-content-subtle">{description}</p>}
        {action && (
          <button
            type="button"
            onClick={action.onClick}
            className="mt-2 rounded-md text-sm font-medium text-content-emphasis underline underline-offset-2 outline-none hover:text-content-default focus-visible:ring-2 focus-visible:ring-border-emphasis"
          >
            {action.label}
          </button>
        )}
      </div>
      {onDismiss && (
        <button
          type="button"
          aria-label="Dismiss"
          onClick={onDismiss}
          className="-m-1 rounded-md p-1 text-content-muted outline-none transition-colors hover:text-content-emphasis focus-visible:ring-2 focus-visible:ring-border-emphasis"
        >
          <Xmark className="size-3.5" />
        </button>
      )}
    </div>
  );
}

/** Show a `CustomToast` through sonner's `<Toaster />`. Returns the toast id. */
export function showToast(props: Omit<CustomToastProps, "onDismiss" | "className">, options?: ExternalToast) {
  return toast.custom(
    (id) => (
      <CustomToast
        {...props}
        action={props.action && { ...props.action, onClick: () => (props.action!.onClick(), toast.dismiss(id)) }}
        onDismiss={() => toast.dismiss(id)}
      />
    ),
    { duration: props.variant === "error" ? 8000 : 4000, ...options },
  );
}
