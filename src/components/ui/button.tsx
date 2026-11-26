"use client";

import { cn } from "@/lib/utils";
import { VariantProps, cva } from "class-variance-authority";
import { ReactNode, forwardRef } from "react";
import { LoadingSpinner } from "@/components/icons/loading-spinner";
import { Tooltip } from "@/components/ui/tooltip";

export const buttonVariants = cva(
  "transition-all outline-none focus-visible:ring-2 focus-visible:ring-border-emphasis focus-visible:ring-offset-2 focus-visible:ring-offset-bg-default",
  {
  variants: {
    variant: {
      primary:
        "border-bg-inverted bg-bg-inverted text-content-inverted hover:bg-bg-inverted/90 hover:ring-4 hover:ring-border-subtle",
      brand:
        "border-brand-600 bg-brand-600 text-white hover:bg-brand-700 hover:ring-4 hover:ring-brand-500/20",
      secondary: cn(
        "border-border-subtle bg-bg-default text-content-emphasis hover:bg-bg-muted focus-visible:border-border-emphasis",
        "data-[state=open]:border-border-emphasis data-[state=open]:ring-4 data-[state=open]:ring-border-subtle",
      ),
      outline: "border-transparent text-content-default hover:bg-bg-subtle",
      success:
        "border-blue-500 bg-blue-500 text-pure-white hover:bg-blue-600 hover:ring-4 hover:ring-blue-500/20",
      danger:
        "border-red-500 bg-red-500 text-pure-white hover:bg-red-600 hover:ring-4 hover:ring-red-500/20",
      "danger-outline":
        "border-transparent bg-transparent text-content-error hover:bg-red-600 hover:text-pure-white",
    },
    size: {
      sm: "h-8 px-2.5 text-sm",
      md: "h-10 px-3 text-sm",
      lg: "h-11 px-4 text-base",
    },
  },
  defaultVariants: {
    variant: "primary",
  },
  },
);

const sizeClasses = { sm: "h-8 px-2.5", md: "h-10 px-3", lg: "h-11 px-4 text-base" };

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  text?: ReactNode | string;
  textWrapperClassName?: string;
  shortcutClassName?: string;
  loading?: boolean;
  icon?: ReactNode;
  shortcut?: string;
  right?: ReactNode;
  disabledTooltip?: string | ReactNode;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      text,
      variant = "primary",
      size,
      className,
      textWrapperClassName,
      shortcutClassName,
      loading,
      icon,
      shortcut,
      disabledTooltip,
      right,
      ...props
    }: ButtonProps,
    forwardedRef,
  ) => {
    if (disabledTooltip) {
      return (
        <Tooltip content={disabledTooltip}>
          <div
            className={cn(
              "border-border-subtle bg-bg-subtle text-content-muted flex h-10 w-full cursor-not-allowed items-center justify-center gap-x-2 rounded-lg border px-4 text-sm transition-all focus:outline-none",
              size && sizeClasses[size],
              {
                "border-transparent bg-transparent":
                  variant?.endsWith("outline"),
              },
              className,
            )}
          >
            {icon}
            {text && (
              <div
                className={cn(
                  "min-w-0 truncate",
                  shortcut && "flex-1 text-left",
                  textWrapperClassName,
                )}
              >
                {text}
              </div>
            )}
            {shortcut && (
              <kbd
                className={cn(
                  "border-border-subtle bg-bg-muted text-content-muted hidden rounded border px-2 py-0.5 text-xs font-light md:inline-block",
                  shortcutClassName,
                )}
              >
                {shortcut}
              </kbd>
            )}
          </div>
        </Tooltip>
      );
    }
    return (
      <button
        ref={forwardedRef}
        // if onClick is passed, it's a "button" type, otherwise it's being used in a form, hence "submit"
        type={props.onClick ? "button" : "submit"}
        className={cn(
          "group flex h-10 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg border px-3 text-sm",
          size && sizeClasses[size],
          props.disabled || loading
            ? "border-border-subtle bg-bg-subtle text-content-subtle cursor-not-allowed outline-none"
            : buttonVariants({ variant }),
          className,
        )}
        disabled={props.disabled || loading}
        {...props}
      >
        {loading ? <LoadingSpinner /> : icon ? icon : null}
        {text && (
          <div
            className={cn(
              "min-w-0 truncate",
              shortcut && "flex-1 text-left",
              textWrapperClassName,
            )}
          >
            {text}
          </div>
        )}
        {shortcut && (
          <kbd
            className={cn(
              "hidden rounded px-2 py-0.5 text-xs font-light transition-all duration-75 md:inline-block",
              {
                "bg-content-inverted/15 text-content-inverted/70": variant === "primary",
                "bg-white/20 text-white/80": variant === "brand",
                "bg-bg-subtle text-content-subtle": variant === "secondary",
                "bg-bg-subtle text-content-subtle group-hover:bg-bg-emphasis":
                  variant === "outline",
                "bg-red-400 text-pure-white": variant === "danger",
                "bg-bg-error text-content-error group-hover:bg-red-500 group-hover:text-pure-white":
                  variant === "danger-outline",
              },
              shortcutClassName,
            )}
          >
            {shortcut}
          </kbd>
        )}
        {right}
      </button>
    );
  },
);

Button.displayName = "Button";

export { Button };
