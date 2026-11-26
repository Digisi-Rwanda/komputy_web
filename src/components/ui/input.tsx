"use client";

import { cn } from "@/lib/utils";
import { AlertCircle } from "lucide-react";
import React, { useCallback, useState } from "react";
import { Eye } from "@/components/icons/nucleo/eye";
import { EyeSlash } from "@/components/icons/nucleo/eye-slash";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, error, ...props }, ref) => {
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    const toggleIsPasswordVisible = useCallback(
      () => setIsPasswordVisible(!isPasswordVisible),
      [isPasswordVisible, setIsPasswordVisible],
    );

    return (
      <div>
        <div className="relative flex">
          <input
            type={isPasswordVisible ? "text" : type}
            className={cn(
              "border-border-default bg-bg-default text-content-emphasis placeholder:text-content-muted h-10 w-full rounded-md border px-3 text-sm transition-colors",
              "focus:border-border-emphasis focus:outline-none focus:ring-2 focus:ring-border-subtle",
              "read-only:bg-bg-subtle read-only:text-content-subtle disabled:cursor-not-allowed disabled:bg-bg-subtle disabled:text-content-muted",
              (type === "password" || error) && "pr-10",
              error &&
                "border-red-500 focus:border-red-500 focus:ring-red-500/20",
              className,
            )}
            ref={ref}
            aria-invalid={error ? true : undefined}
            {...props}
          />

          <div className="group">
            {error && (
              <div className="pointer-events-none absolute inset-y-0 right-0 flex flex-none items-center px-2.5">
                <AlertCircle
                  className={cn(
                    "size-5 text-bg-default",
                    type === "password" &&
                      "transition-opacity group-hover:opacity-0",
                  )}
                  fill="#ef4444"
                />
              </div>
            )}
            {type === "password" && (
              <button
                className={cn(
                  "absolute inset-y-0 right-0 flex items-center rounded-r-md px-3 outline-none focus-visible:ring-2 focus-visible:ring-border-emphasis",
                  error &&
                    "opacity-0 transition-opacity group-hover:opacity-100",
                )}
                type="button"
                onClick={() => toggleIsPasswordVisible()}
                aria-label={
                  isPasswordVisible ? "Hide password" : "Show password"
                }
              >
                {isPasswordVisible ? (
                  <Eye
                    className="size-4 flex-none text-content-subtle transition hover:text-content-default"
                    aria-hidden
                  />
                ) : (
                  <EyeSlash
                    className="size-4 flex-none text-content-subtle transition hover:text-content-default"
                    aria-hidden
                  />
                )}
              </button>
            )}
          </div>
        </div>

        {error && (
          <span
            className="mt-2 block text-sm text-content-error"
            role="alert"
            aria-live="assertive"
          >
            {error}
          </span>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";

export { Input };
