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
          "border-border-default bg-bg-default text-content-emphasis placeholder:text-content-muted block min-h-20 w-full rounded-md border px-3 py-2 text-sm transition-colors",
          "focus:border-border-emphasis focus:outline-none focus:ring-2 focus:ring-border-subtle",
          "disabled:bg-bg-subtle disabled:text-content-muted disabled:cursor-not-allowed",
          error && "border-red-500 focus:border-red-500 focus:ring-red-500/20",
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
