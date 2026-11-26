"use client";

import { cn } from "@/lib/utils";
import { forwardRef, useRef, useState } from "react";

export interface OtpInputProps {
  length?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Fires once every slot is filled. */
  onComplete?: (value: string) => void;
  disabled?: boolean;
  error?: boolean;
  autoFocus?: boolean;
  className?: string;
  "aria-label"?: string;
}

/**
 * Digit-per-box code input backed by one real `<input>`, so paste, SMS autofill
 * (`autocomplete="one-time-code"`), and screen readers all work natively.
 */
export const OtpInput = forwardRef<HTMLInputElement, OtpInputProps>(
  (
    { length = 6, value: valueProp, defaultValue = "", onValueChange, onComplete, disabled, error, autoFocus, className, ...aria },
    ref,
  ) => {
    const inputRef = useRef<HTMLInputElement | null>(null);
    const [inner, setInner] = useState(defaultValue);
    const [focused, setFocused] = useState(false);
    const value = (valueProp ?? inner).slice(0, length);

    return (
      <div className={cn("relative", className)}>
        <input
          ref={(el) => {
            inputRef.current = el;
            if (typeof ref === "function") ref(el);
            else if (ref) ref.current = el;
          }}
          value={value}
          onChange={(e) => {
            const v = e.target.value.replace(/\D/g, "").slice(0, length);
            if (valueProp === undefined) setInner(v);
            onValueChange?.(v);
            if (v.length === length && v !== value) onComplete?.(v);
          }}
          onFocus={(e) => {
            setFocused(true);
            e.target.setSelectionRange(e.target.value.length, e.target.value.length);
          }}
          onBlur={() => setFocused(false)}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={length}
          disabled={disabled}
          autoFocus={autoFocus}
          aria-label={aria["aria-label"] ?? `${length}-digit code`}
          aria-invalid={error || undefined}
          className="absolute inset-0 z-10 h-full w-full cursor-text border-none bg-transparent text-transparent caret-transparent opacity-0 outline-none disabled:cursor-not-allowed"
        />
        <div aria-hidden className="flex w-full items-center justify-between gap-2">
          {[...Array(length)].map((_, i) => {
            const active = focused && (i === value.length || (value.length === length && i === length - 1));
            return (
              <div
                key={i}
                className={cn(
                  "relative flex h-12 w-full max-w-12 items-center justify-center rounded-lg border bg-bg-default text-lg font-medium tabular-nums text-content-emphasis transition-[border-color,box-shadow] duration-150",
                  error ? "border-content-error" : "border-border-subtle",
                  active && (error ? "ring-4 ring-bg-error" : "border-border-emphasis ring-4 ring-border-subtle/60"),
                  disabled && "bg-bg-subtle text-content-subtle",
                )}
              >
                {value[i]}
                {active && !value[i] && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="h-5 w-px animate-pulse bg-content-emphasis" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  },
);
OtpInput.displayName = "OtpInput";
