"use client";

import { cn } from "@/lib/utils";
import { forwardRef, useState, type InputHTMLAttributes } from "react";

export interface AmountInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "type" | "prefix"> {
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number | null) => void;
  /** ISO 4217 code shown as suffix and used for the symbol. */
  currency?: string;
  /** "currency" shows a symbol prefix; "percent" a % suffix. */
  type?: "currency" | "percent";
  /** Max fraction digits. */
  decimals?: number;
  error?: boolean;
}

function symbolFor(currency: string) {
  try {
    return (
      new Intl.NumberFormat("en-US", { style: "currency", currency, currencyDisplay: "narrowSymbol" })
        .formatToParts(0)
        .find((p) => p.type === "currency")?.value ?? currency
    );
  } catch {
    return currency;
  }
}

/** Numeric amount field with currency symbol/code adornments. Accepts only digits and one decimal point. */
export const AmountInput = forwardRef<HTMLInputElement, AmountInputProps>(
  (
    { value: valueProp, defaultValue = null, onValueChange, currency = "USD", type = "currency", decimals = 2, error, className, disabled, ...props },
    ref,
  ) => {
    const controlled = valueProp !== undefined;
    const [text, setText] = useState(() => (controlled ? valueProp : defaultValue)?.toString() ?? "");
    // resync when a controlled value changes from outside
    const shown = controlled && valueProp !== (text === "" ? null : Number(text)) ? (valueProp?.toString() ?? "") : text;

    const isPercent = type === "percent";
    return (
      <div
        className={cn(
          "flex h-9 w-full items-center rounded-xl border bg-bg-default text-sm transition-[border-color,box-shadow] duration-150",
          error
            ? "border-content-error focus-within:ring-4 focus-within:ring-bg-error"
            : "border-border-subtle focus-within:border-border-emphasis focus-within:ring-4 focus-within:ring-border-subtle/60",
          disabled && "cursor-not-allowed bg-bg-subtle",
          className,
        )}
      >
        {!isPercent && <span className="pl-3 text-content-subtle">{symbolFor(currency)}</span>}
        <input
          ref={ref}
          inputMode="decimal"
          autoComplete="off"
          placeholder="0"
          disabled={disabled}
          aria-invalid={error || undefined}
          value={shown}
          onChange={(e) => {
            const re = new RegExp(`^\\d*${decimals > 0 ? `(\\.\\d{0,${decimals}})?` : ""}$`);
            const v = e.target.value.replace(/,/g, "");
            if (!re.test(v)) return;
            setText(v);
            onValueChange?.(v === "" || v === "." ? null : Number(v));
          }}
          className={cn(
            "h-full min-w-0 flex-1 border-none bg-transparent px-1.5 tabular-nums text-content-emphasis outline-none placeholder:text-content-muted focus:ring-0 disabled:cursor-not-allowed",
            isPercent && "pl-3",
          )}
          {...props}
        />
        <span className="pr-3 text-content-subtle">{isPercent ? "%" : currency.toUpperCase()}</span>
      </div>
    );
  },
);
AmountInput.displayName = "AmountInput";
