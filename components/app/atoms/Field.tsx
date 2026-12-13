"use client";
import { createContext, useContext, useId, useRef, useState } from "react";
import { Calendar, Check, ChevronDown, Minus, Plus, Search } from "lucide-react";
import { cn } from "@/lib/cn";
import { Kbd } from "./Numbers";

const BOX = "h-9 w-full border border-line-2 bg-white px-3 font-ui text-sm text-ink placeholder:text-subtle outline-none transition-colors hover:border-ink/40 focus:border-blue focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-blue aria-invalid:border-bad disabled:bg-fill disabled:text-subtle";

/** The Field a control sits in: its id (so the label names it) and the hint or error that describes it. */
const FieldCtx = createContext<{ id: string; describedBy?: string; invalid: boolean } | null>(null);
/** A control's id, description and invalid state from its Field, unless the caller set them. */
function useFieldProps(rest: { id?: string; "aria-describedby"?: string; "aria-invalid"?: React.AriaAttributes["aria-invalid"] }) {
  const f = useContext(FieldCtx);
  return { id: rest.id ?? f?.id, "aria-describedby": rest["aria-describedby"] ?? f?.describedBy, "aria-invalid": rest["aria-invalid"] ?? (f?.invalid || undefined) };
}

/** Label + control + hint/error. Pass the control as children; the label names it (its own id, or `id`), and the hint or error describes it. */
export function Field({ label, hint, error, id, children, className }: { label?: React.ReactNode; hint?: React.ReactNode; error?: React.ReactNode; id?: string; children: React.ReactNode; className?: string }) {
  const auto = useId();
  const fid = id ?? auto, note = error || hint ? `${fid}-note` : undefined;
  return (
    <div className={cn("grid gap-1.5", className)}>
      {label && <label htmlFor={fid} className="font-ui text-[0.8rem] text-body">{label}</label>}
      <FieldCtx.Provider value={{ id: fid, describedBy: note, invalid: !!error }}>{children}</FieldCtx.Provider>
      {(error || hint) && <p id={note} className={cn("font-ui text-xs", error ? "text-bad" : "text-subtle")}>{error ?? hint}</p>}
    </div>
  );
}

export function Input({ className, ...rest }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...rest} {...useFieldProps(rest)} className={cn(BOX, className)} />;
}

/** Search field with a key hint ("/" or "⌘K") on the right. */
export function SearchInput({ kbd = "/", className, ...rest }: { kbd?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <span className={cn("relative flex items-center", className)}>
      <Search aria-hidden strokeWidth={1.5} className="pointer-events-none absolute left-3 size-4 text-body" />
      <input type="search" aria-label={rest.placeholder ?? "Search"} {...rest} className={cn(BOX, "pl-9 pr-9 [&::-webkit-search-cancel-button]:hidden")} />
      {kbd && <Kbd className="pointer-events-none absolute right-2">{kbd}</Kbd>}
    </span>
  );
}

export function Select({ className, children, ...rest }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  // min-w keeps the value visible when a flex row squeezes the field (padding alone ate the 46px it got).
  return (
    <span className={cn("relative flex min-w-22 items-center", className)}>
      <select {...rest} {...useFieldProps(rest)} className={cn(BOX, "min-w-0 appearance-none truncate pr-8")}>{children}</select>
      <ChevronDown aria-hidden strokeWidth={1.5} className="pointer-events-none absolute right-2.5 size-4 text-body" />
    </span>
  );
}

const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "2026-12-31" → "31 Dec 2026". */
export const fmtDate = (iso: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? `${+m[3]} ${MON[+m[2] - 1]} ${m[1]}` : "";
};
/** "31 Dec 2026", "31/12/2026" or ISO → "2026-12-31"; "" when unreadable. */
export const parseDate = (s: string) => {
  const t = s.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return fmtDate(t) ? t : "";
  let m = /^(\d{1,2})\s+([A-Za-z]{3})[a-z]*\.?\s+(\d{4})$/.exec(t);
  const mi = m ? MON.findIndex((x) => x.toLowerCase() === m![2].toLowerCase()) : -1;
  let d = 0, mo = 0, y = 0;
  if (m && mi >= 0) [d, mo, y] = [+m[1], mi + 1, +m[3]];
  else if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(t))) [d, mo, y] = [+m[1], +m[2], +m[3]];
  else return "";
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d ? dt.toISOString().slice(0, 10) : "";
};

type DateProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange"> & { value?: string; defaultValue?: string; onValueChange?: (iso: string) => void };

/** Shows "31 Dec 2026" (not the browser's locale format). Type a date or use the calendar button, which opens the native picker.
 *  value/defaultValue/onValueChange use ISO "YYYY-MM-DD"; unreadable text marks the field aria-invalid. */
export function DateField({ className, value, defaultValue = "", onValueChange, onBlur, ...rest }: DateProps) {
  const [inner, setInner] = useState(defaultValue);
  const iso = value ?? inner;
  const [text, setText] = useState<string | null>(null); // non-null while typing
  const picker = useRef<HTMLInputElement>(null);
  const set = (v: string) => (setInner(v), onValueChange?.(v));
  const bad = text != null && text.trim() !== "" && !parseDate(text);
  const fp = useFieldProps(rest);
  return (
    <span className={cn("relative flex items-stretch", className)}>
      <input
        type="text"
        inputMode="text"
        autoComplete="off"
        placeholder="31 Dec 2026"
        {...rest}
        id={fp.id}
        aria-describedby={fp["aria-describedby"]}
        aria-invalid={fp["aria-invalid"] || bad || undefined}
        value={text ?? fmtDate(iso)}
        onChange={(e) => setText(e.target.value)}
        onBlur={(e) => {
          if (text != null) { const v = parseDate(text); if (v || !text.trim()) set(v); if (v || !text.trim()) setText(null); }
          onBlur?.(e);
        }}
        className={cn(BOX, "min-w-0 flex-1 tabular-nums")}
      />
      <button type="button" aria-label="Open calendar" disabled={rest.disabled} onClick={() => picker.current?.showPicker?.()} className="grid w-10 shrink-0 place-items-center border border-l-0 border-line-2 bg-white text-body hover:bg-fill focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-blue">
        <Calendar aria-hidden strokeWidth={1.5} className="size-4" />
      </button>
      <input ref={picker} type="date" tabIndex={-1} aria-hidden value={iso} onChange={(e) => (set(e.target.value), setText(null))} className="pointer-events-none absolute right-0 bottom-0 size-px opacity-0" />
    </span>
  );
}

/** Textarea with a live "n / max" counter when maxLength is set. */
export function Textarea({ className, maxLength, onChange, defaultValue, ...rest }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const [n, setN] = useState(String(rest.value ?? defaultValue ?? "").length);
  return (
    <span className={cn("relative block", className)}>
      <textarea {...rest} {...useFieldProps(rest)} defaultValue={defaultValue} maxLength={maxLength} onChange={(e) => (setN(e.target.value.length), onChange?.(e))} className={cn(BOX, "h-auto min-h-20 resize-y py-2")} />
      {maxLength && <span className="pointer-events-none absolute right-2 bottom-1.5 font-mono text-[0.65rem] text-subtle tabular-nums">{n} / {maxLength}</span>}
    </span>
  );
}

export function NumberStepper({ value, onChange, min = -Infinity, max = Infinity, step = 1, label = "Value", className }: { value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; label?: string; className?: string }) {
  const set = (v: number) => onChange(Math.min(max, Math.max(min, v)));
  const btn = "grid size-9 place-items-center text-body hover:bg-fill disabled:text-line-2 focus-visible:outline-2 focus-visible:outline-blue";
  return (
    <span className={cn("inline-flex h-9 items-center border border-line-2 bg-white", className)}>
      <button type="button" aria-label={`Decrease ${label}`} className={btn} disabled={value <= min} onClick={() => set(value - step)}><Minus className="size-3.5" /></button>
      <input aria-label={label} inputMode="numeric" value={value} onChange={(e) => !isNaN(+e.target.value) && set(+e.target.value)} className="h-full w-12 border-x border-line text-center font-mono text-sm tabular-nums outline-none focus:bg-wash" />
      <button type="button" aria-label={`Increase ${label}`} className={btn} disabled={value >= max} onClick={() => set(value + step)}><Plus className="size-3.5" /></button>
    </span>
  );
}

type Tick = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> & { label?: React.ReactNode };

/** Native checkbox, square, blue when checked. */
export function Checkbox({ label, className, id, ...rest }: Tick) {
  const auto = useId();
  const box = (
    <span className="relative inline-grid size-4 shrink-0 place-items-center">
      <input type="checkbox" id={id ?? auto} {...rest} className="peer size-4 appearance-none border border-line-2 bg-white checked:border-blue checked:bg-blue hover:border-ink/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue disabled:bg-fill" />
      <Check aria-hidden strokeWidth={3} className="pointer-events-none absolute size-3 text-white opacity-0 peer-checked:opacity-100" />
    </span>
  );
  if (!label) return <span className={className}>{box}</span>;
  return (
    <label htmlFor={id ?? auto} className={cn("inline-flex cursor-pointer items-center gap-2 font-ui text-sm text-body", className)}>
      {box}
      {label}
    </label>
  );
}

/** Native radio; round is the one shape exception (it is the platform's radio affordance in P01). */
export function Radio({ label, className, ...rest }: Tick) {
  return (
    <label className={cn("inline-flex cursor-pointer items-center gap-2 font-ui text-sm text-body", className)}>
      <input type="radio" {...rest} className="size-4 appearance-none rounded-full border border-line-2 bg-white checked:border-[5px] checked:border-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue" />
      {label}
    </label>
  );
}

/** Toggle with a square knob. */
export function Switch({ checked, onChange, label, disabled, className }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean; className?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn("relative inline-flex h-5 w-9 shrink-0 items-center border p-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue disabled:opacity-50", checked ? "border-blue bg-blue" : "border-line-2 bg-fill", className)}
    >
      <span className={cn("size-3.5 bg-white transition-transform motion-reduce:transition-none", checked ? "translate-x-4" : "bg-line-2")} />
    </button>
  );
}
