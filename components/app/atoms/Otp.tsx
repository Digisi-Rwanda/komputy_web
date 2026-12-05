"use client";
import { useRef } from "react";
import { cn } from "@/lib/cn";

/** 6-box one-time-code input. Typing advances, Backspace goes back, arrows move, paste fills all boxes. */
export function OtpInput({ value, onChange, length = 6, invalid, label = "Verification code", autoFocus, className }: { value: string; onChange: (v: string) => void; length?: number; invalid?: boolean; label?: string; autoFocus?: boolean; className?: string }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const focus = (i: number) => refs.current[Math.max(0, Math.min(length - 1, i))]?.focus();
  const put = (i: number, digits: string) => {
    const next = (value.padEnd(length, " ").slice(0, i) + digits + value.padEnd(length, " ").slice(i + digits.length)).slice(0, length);
    onChange(next.trimEnd());
    focus(i + digits.length);
  };
  return (
    <div role="group" aria-label={label} className={cn("flex gap-2", className)}>
      {Array.from({ length }, (_, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          aria-label={`Digit ${i + 1} of ${length}`}
          aria-invalid={invalid || undefined}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          autoFocus={autoFocus && i === 0}
          maxLength={length}
          value={value[i]?.trim() ?? ""}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => { const d = e.target.value.replace(/\D/g, ""); if (d) put(i, d.length <= 2 ? d.slice(-1) : d.slice(0, length - i)); /* 2 = typed over a filled box; more = autofill */ }}
          onPaste={(e) => { e.preventDefault(); const d = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length - i); if (d) put(i, d); }}
          onKeyDown={(e) => {
            if (e.key === "Backspace") { e.preventDefault(); if (value[i]?.trim()) { put(i, " "); focus(i); } else if (i) { put(i - 1, " "); focus(i - 1); } }
            else if (e.key === "ArrowLeft") { e.preventDefault(); focus(i - 1); }
            else if (e.key === "ArrowRight") { e.preventDefault(); focus(i + 1); }
          }}
          className={cn("size-11 border bg-white text-center font-mono text-lg text-ink tabular-nums outline-none focus:border-blue focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-blue", invalid ? "border-bad" : "border-line-2")}
        />
      ))}
    </div>
  );
}
