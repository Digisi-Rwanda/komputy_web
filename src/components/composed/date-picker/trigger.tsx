"use client";

import { cn } from "@/lib/utils";
import { VariantProps, cva } from "class-variance-authority";
import { Calendar, ChevronDown } from "lucide-react";
import { ComponentProps, forwardRef } from "react";

const triggerStyles = cva(
  [
    "group peer flex appearance-none items-center gap-x-2 truncate rounded-lg border px-3 h-10 outline-none transition-all text-sm",
    "bg-bg-default border-border-subtle text-content-emphasis placeholder-content-muted transition-all",
    "cursor-pointer disabled:cursor-not-allowed",
    "disabled:bg-bg-subtle disabled:text-content-muted",
    "focus-visible:border-border-emphasis data-[state=open]:border-border-emphasis data-[state=open]:ring-4 data-[state=open]:ring-border-subtle",
    //" aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-bg-error aria-[invalid=true]:border-content-error invalid:ring-2 invalid:ring-bg-error invalid:border-content-error",
  ],
  {
    variants: {
      hasError: {
        true: "ring-2 ring-bg-error border-content-error",
      },
    },
  },
);

interface TriggerProps
  extends ComponentProps<"button">,
    VariantProps<typeof triggerStyles> {
  placeholder?: string;
}

const Trigger = forwardRef<HTMLButtonElement, TriggerProps>(
  (
    {
      className,
      children,
      placeholder,
      hasError,
      disabled,
      ...props
    }: TriggerProps,
    forwardedRef,
  ) => {
    return (
      <button
        ref={forwardedRef}
        className={cn(triggerStyles({ hasError }), className)}
        disabled={disabled}
        {...props}
      >
        <Calendar className="h-4 w-4 shrink-0" />
        <span className="flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-left">
          {children ? (
            children
          ) : placeholder ? (
            <span className="text-content-muted">{placeholder}</span>
          ) : null}
        </span>
        <ChevronDown
          className={`h-4 w-4 flex-shrink-0 text-content-muted transition-transform duration-75 group-data-[state=open]:rotate-180`}
        />
      </button>
    );
  },
);

Trigger.displayName = "DatePicker.Trigger";

export { Trigger };
