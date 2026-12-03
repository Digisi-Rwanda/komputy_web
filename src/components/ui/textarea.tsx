import { cn } from "@/lib/utils";
import { forwardRef, TextareaHTMLAttributes } from "react";

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, ...props }, ref) => (
    <div>
      <textarea
        ref={ref}
        aria-invalid={error ? true : undefined}
        className={cn(
          "bg-bg-muted text-content-emphasis placeholder:text-content-muted ring-1 ring-inset ring-navy-900/[0.07] block min-h-20 w-full rounded-xl border-0 px-3 py-2 text-sm transition-colors motion-reduce:transition-none",
          "focus:bg-bg-default focus:outline-none focus:ring-2 focus:ring-brand-500",
          "disabled:bg-bg-subtle disabled:text-content-muted disabled:cursor-not-allowed",
          error && "ring-red-500 focus:ring-red-500",
          className,
        )}
        {...props}
      />
      {error && (
        <span className="text-content-error mt-2 block text-sm" role="alert">
          {error}
        </span>
      )}
    </div>
  ),
);
Textarea.displayName = "Textarea";
