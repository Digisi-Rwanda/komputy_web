import { forwardRef, type ComponentProps, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

/** Mono uppercase label + control + help/error line. Wire `htmlFor` to the control id. */
export function Field({ label, htmlFor, help, error, required, aside, className, children }: {
  label: ReactNode; htmlFor: string; help?: ReactNode; error?: string; required?: boolean; aside?: ReactNode; className?: string; children: ReactNode;
}) {
  return (
    <div className={cn("flex flex-col", className)}>
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={htmlFor} className="font-mono text-tag uppercase text-ink">
          {label}
          {required && <span aria-hidden className="text-blue"> *</span>}
        </label>
        {aside}
      </div>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} role="alert" className="mt-1.5 text-[0.82rem] text-bad">{error}</p>
      ) : help ? (
        <p id={`${htmlFor}-help`} className="mt-1.5 text-[0.82rem] text-muted">{help}</p>
      ) : null}
    </div>
  );
}

const line =
  "w-full border-0 border-b border-ink/25 bg-transparent px-0 py-2.5 text-[0.98rem] text-ink placeholder:font-mono placeholder:text-[0.85rem] placeholder:text-mark " +
  "transition-colors hover:border-ink/50 focus:border-blue focus:ring-0 focus:outline-none aria-[invalid=true]:border-bad disabled:opacity-50";

/** Underline input (the house style for every form). */
export const Input = forwardRef<HTMLInputElement, ComponentProps<"input">>(function Input({ className, ...p }, ref) {
  return <input ref={ref} className={cn(line, "mt-1", className)} {...p} />;
});

export const Textarea = forwardRef<HTMLTextAreaElement, ComponentProps<"textarea">>(function Textarea({ className, ...p }, ref) {
  return <textarea ref={ref} className={cn("mt-2 min-h-28 w-full resize-y border border-ink/25 bg-paper p-3 text-[0.98rem] placeholder:font-mono placeholder:text-[0.85rem] placeholder:text-mark focus:border-blue focus:outline-none aria-[invalid=true]:border-bad", className)} {...p} />;
});

export const Select = forwardRef<HTMLSelectElement, ComponentProps<"select">>(function Select({ className, children, ...p }, ref) {
  return (
    <span className="relative mt-1 block">
      <select ref={ref} className={cn(line, "appearance-none pr-8", className)} {...p}>{children}</select>
      <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-0 size-4 -translate-y-1/2" strokeWidth={1.75} />
    </span>
  );
});

/** Square checkbox with label. */
export function Checkbox({ label, className, ...p }: { label: ReactNode } & ComponentProps<"input">) {
  return (
    <label className={cn("inline-flex cursor-pointer items-start gap-2.5 text-[0.92rem] text-ink-2", className)}>
      <input type="checkbox" className="peer mt-0.5 size-[18px] shrink-0 cursor-pointer appearance-none border border-ink/40 bg-paper bg-center bg-no-repeat checked:border-blue checked:bg-blue checked:bg-[url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2016%2016%22%3E%3Cpath%20d=%22M3.5%208.5l3%203%206-7%22%20fill=%22none%22%20stroke=%22white%22%20stroke-width=%222%22/%3E%3C/svg%3E')] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue" {...p} />
      <span>{label}</span>
    </label>
  );
}

/** Mono button-group radio, e.g. Contact topic or Monthly/Yearly. Uses native radios for a11y. */
export function Segmented<T extends string>({ name, options, value, onChange, className, size = "md" }: {
  name: string; options: { value: T; label: ReactNode }[]; value: T; onChange: (v: T) => void; className?: string; size?: "sm" | "md";
}) {
  return (
    <div role="radiogroup" className={cn("inline-flex flex-wrap border border-ink/70", className)}>
      {options.map((o) => (
        <label key={o.value} className={cn("relative cursor-pointer border-r border-ink/70 font-mono uppercase transition-colors last:border-r-0 has-[:checked]:bg-ink has-[:checked]:text-on-ink has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-blue hover:bg-wash has-[:checked]:hover:bg-ink", size === "md" ? "px-4 py-2.5 text-[0.75rem]" : "px-3 py-1.5 text-[0.7rem]")}>
          <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="sr-only" />
          {o.label}
        </label>
      ))}
    </div>
  );
}

/** Inline form-level message (error or success). */
export function FormNotice({ tone = "error", children }: { tone?: "error" | "success" | "info"; children: ReactNode }) {
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("border-l-2 px-4 py-3 text-[0.9rem]", tone === "error" && "border-bad bg-bad/5 text-bad", tone === "success" && "border-ok bg-ok/5 text-ink", tone === "info" && "border-blue bg-wash text-ink")}>
      {children}
    </div>
  );
}
