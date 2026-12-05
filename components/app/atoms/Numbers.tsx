"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/cn";

const fmt = (n: number, d = 2) => n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

/** "USD 12,846,210.55": currency small + muted, figures tabular. */
export function Money({ value, currency = "USD", decimals = 2, className }: { value: number; currency?: string | null; decimals?: number; className?: string }) {
  return (
    <span className={cn("tabular-nums", className)}>
      {currency && <span className="mr-[0.3em] text-[0.62em] text-subtle">{currency}</span>}
      {fmt(value, decimals)}
    </span>
  );
}

/** "USD 31.5M". */
export function Compact({ value, currency = "USD", className }: { value: number; currency?: string | null; className?: string }) {
  const s = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: value >= 1e9 ? 2 : 1 }).format(value);
  return <span className={cn("tabular-nums", className)}>{currency ? `${currency} ${s}` : s}</span>;
}

/** ▲ green / ▼ red. `invert` when down is good (e.g. ECL falling). */
export function Delta({ value, unit = "%", suffix, invert, className }: { value: number; unit?: "%" | "pts" | ""; suffix?: React.ReactNode; invert?: boolean; className?: string }) {
  const up = value >= 0;
  const good = invert ? !up : up;
  return (
    <span className={cn("inline-flex items-baseline gap-1 tabular-nums", className)}>
      <span className={good ? "text-s1" : "text-bad"} aria-label={up ? "up" : "down"}>{up ? "▲" : "▼"}</span>
      <span className={good ? "text-s1-ink" : "text-bad"}>{fmt(Math.abs(value), 1)}{unit === "pts" ? " pts" : unit}</span>
      {suffix && <span className="text-subtle">{suffix}</span>}
    </span>
  );
}

/** Mono ID with an optional copy button. */
export function MonoId({ children, copy = true, className }: { children: string; copy?: boolean; className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <span className={cn("inline-flex items-center gap-1.5 font-mono tabular-nums text-ink", className)}>
      {children}
      {copy && (
        <button
          type="button"
          aria-label={`Copy ${children}`}
          onClick={() => navigator.clipboard?.writeText(children).then(() => (setDone(true), setTimeout(() => setDone(false), 1200)))}
          className="grid size-5 place-items-center text-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-blue"
        >
          {done ? <Check className="size-3.5 text-s1" /> : <Copy strokeWidth={1.5} className="size-3.5" />}
        </button>
      )}
    </span>
  );
}

export function EngineTag({ version = "v1.3.0", className }: { version?: string; className?: string }) {
  return <span className={cn("inline-flex h-6 items-center border border-ink px-2 font-mono text-[0.68rem] tracking-[0.06em] text-ink uppercase", className)}>Engine {version}</span>;
}

export function Kbd({ children, className }: { children: React.ReactNode; className?: string }) {
  return <kbd className={cn("inline-grid h-5 min-w-5 place-items-center border border-line-2 bg-fill px-1 font-mono text-[0.65rem] leading-none text-body", className)}>{children}</kbd>;
}
