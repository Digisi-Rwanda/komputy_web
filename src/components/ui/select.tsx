import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";
import { forwardRef, SelectHTMLAttributes } from "react";

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  error?: string;
}

/** Styled native <select>: accessible and mobile-friendly with no JS. */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, error, children, ...props }, ref) => (
    <div>
      <div className="relative">
        <select
          ref={ref}
          aria-invalid={error ? true : undefined}
          className={cn(
            "bg-bg-muted text-content-emphasis ring-1 ring-inset ring-navy-900/[0.07] h-10 w-full appearance-none rounded-xl border-0 bg-none py-0 pl-3 pr-9 text-sm transition-colors motion-reduce:transition-none",
            "focus:bg-bg-default focus:ring-brand-500 focus:outline-none focus:ring-2",
            "disabled:bg-bg-subtle disabled:text-content-muted disabled:cursor-not-allowed",
            error && "ring-red-500 focus:ring-red-500",
            className,
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden
          className="text-content-subtle pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2"
        />
      </div>
      {error && (
        <span className="text-content-error mt-2 block text-sm" role="alert">
          {error}
        </span>
      )}
    </div>
  ),
);
Select.displayName = "Select";
