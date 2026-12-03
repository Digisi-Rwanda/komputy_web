"use client";

import { cn } from "@/lib/utils";
import { VariantProps, cva } from "class-variance-authority";
import { Calendar, ChevronDown } from "lucide-react";
import { ComponentProps, forwardRef } from "react";

const triggerStyles = cva(
  [
    "group peer flex appearance-none items-center gap-x-2 truncate rounded-full px-4 h-10 outline-none ring-1 ring-navy-900/10 transition-all motion-reduce:transition-none text-sm",
    "bg-bg-default text-content-emphasis placeholder-content-muted hover:bg-bg-muted",
    "cursor-pointer disabled:cursor-not-allowed",
    "disabled:bg-bg-subtle disabled:text-content-muted",
    "focus-visible:ring-2 focus-visible:ring-brand-500 data-[state=open]:ring-navy-900/20",
    //" aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-bg-error aria-[invalid=true]:border-content-error invalid:ring-2 invalid:ring-bg-error invalid:border-content-error",
  ],
  {
    variants: {
      hasError: {
        true: "ring-2 ring-content-error",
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
