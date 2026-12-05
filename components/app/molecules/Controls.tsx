"use client";
import { ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Checkbox } from "../atoms/Field";
import { Popover } from "./Overlays";

type Opt<T extends string> = { value: T; label: React.ReactNode; count?: number; disabled?: boolean };

/** Underline tabs with optional counts. Arrow keys move between tabs. Render the panel yourself. */
export function Tabs<T extends string>({ items, value, onChange, label = "Tabs", className }: { items: Opt<T>[]; value: T; onChange: (v: T) => void; label?: string; className?: string }) {
  const move = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    const next = items[(i + d + items.length) % items.length];
    onChange(next.value);
    (e.currentTarget.parentElement?.children[items.indexOf(next)] as HTMLElement)?.focus();
  };
  return (
    <div role="tablist" aria-label={label} className={cn("flex gap-6 border-b border-line", className)}>
      {items.map((t, i) => {
        const on = t.value === value;
        return (
          <button key={t.value} role="tab" type="button" aria-selected={on} tabIndex={on ? 0 : -1} disabled={t.disabled} onKeyDown={(e) => move(e, i)} onClick={() => onChange(t.value)}
            className={cn("-mb-px flex h-10 items-center gap-1.5 border-b-2 font-ui text-sm transition-colors focus-visible:outline-2 focus-visible:outline-blue disabled:text-line-2", on ? "border-blue text-blue" : "border-transparent text-body hover:text-ink")}>
            {t.label}
            {t.count != null && <span className={cn("grid h-4.5 min-w-4.5 place-items-center px-1 font-mono text-[0.62rem] tabular-nums", on ? "bg-blue text-white" : "bg-off-wash text-body")}>{t.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

/** Segmented control: ink-filled active cell (DASHBOARD_PLAN §1.2). */
export function Segmented<T extends string>({ items, value, onChange, label = "Options", size = "md", className }: { items: Opt<T>[]; value: T; onChange: (v: T) => void; label?: string; size?: "sm" | "md"; className?: string }) {
  return (
    <div role="radiogroup" aria-label={label} className={cn("inline-flex border border-line-2 bg-white", className)}>
      {items.map((t) => {
        const on = t.value === value;
        return (
          <button key={t.value} type="button" role="radio" aria-checked={on} disabled={t.disabled} onClick={() => onChange(t.value)}
            className={cn("border-r border-line-2 px-4 font-mono tracking-[0.04em] uppercase last:border-r-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue disabled:text-line-2", size === "sm" ? "h-7 text-[0.66rem]" : "h-9 text-[0.72rem]", on ? "bg-tile text-white" : "text-body hover:bg-fill")}>
            {t.label}
            {t.count != null && <span className="ml-1.5 opacity-60 tabular-nums">{t.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

/** Active filter chip "Status: Needs review ×". */
export function FilterChip({ label, value, onRemove, className }: { label: string; value: React.ReactNode; onRemove?: () => void; className?: string }) {
  return (
    <span className={cn("inline-flex h-7 items-center gap-1.5 border border-line-blue bg-wash pl-2.5 font-ui text-[0.8rem] text-ink", !onRemove && "pr-2.5", className)}>
      <span className="text-body">{label}:</span> {value}
      {onRemove && (
        <button type="button" aria-label={`Remove filter ${label}`} onClick={onRemove} className="grid size-7 place-items-center text-body hover:text-ink focus-visible:outline-2 focus-visible:outline-blue">
          <X strokeWidth={1.5} className="size-3.5" />
        </button>
      )}
    </span>
  );
}

/** Facet button opening a checkbox list with counts. */
export function FacetMenu<T extends string>({ label, options, selected, onChange, className }: { label: string; options: Opt<T>[]; selected: T[]; onChange: (v: T[]) => void; className?: string }) {
  return (
    <Popover
      className="min-w-56 p-1.5"
      trigger={
        <button type="button" className={cn("inline-flex h-8 items-center gap-1.5 border border-line-2 bg-white px-2.5 font-ui text-[0.8rem] text-ink hover:border-ink focus-visible:outline-2 focus-visible:outline-blue", selected.length && "border-line-blue bg-wash", className)}>
          {label}{selected.length ? <span className="font-mono text-[0.68rem] text-blue">{selected.length}</span> : <span className="text-subtle">: all</span>}
          <ChevronDown aria-hidden strokeWidth={1.5} className="size-3.5" />
        </button>
      }
    >
      <fieldset>
        <legend className="sr-only">{label}</legend>
        {options.map((o) => (
          <div key={o.value} className="flex h-8 items-center justify-between gap-4 px-1.5 hover:bg-fill">
            <Checkbox label={o.label} checked={selected.includes(o.value)} onChange={(e) => onChange(e.target.checked ? [...selected, o.value] : selected.filter((s) => s !== o.value))} />
            {o.count != null && <span className="font-mono text-[0.68rem] text-subtle tabular-nums">{o.count}</span>}
          </div>
        ))}
      </fieldset>
      {selected.length > 0 && (
        <button type="button" onClick={() => onChange([])} className="mt-1 w-full border-t border-line px-1.5 pt-2 pb-1 text-left font-mono text-[0.68rem] text-blue uppercase hover:underline">Clear</button>
      )}
    </Popover>
  );
}

export type Density = "comfortable" | "compact";
export function DensityToggle({ value, onChange }: { value: Density; onChange: (v: Density) => void }) {
  return <Segmented size="sm" label="Row density" value={value} onChange={onChange} items={[{ value: "comfortable", label: "Comfortable" }, { value: "compact", label: "Compact" }]} />;
}

/** "Rows 1-20 of 897 · PREV · Page 1 of 45 · NEXT". page is 1-based. */
export function Pagination({ page, pageSize, total, onChange, className }: { page: number; pageSize: number; total: number; onChange: (p: number) => void; className?: string }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total ? (page - 1) * pageSize + 1 : 0;
  const btn = "h-7 border border-line-2 px-2.5 font-mono text-[0.68rem] uppercase hover:border-ink disabled:border-line disabled:text-line-2 focus-visible:outline-2 focus-visible:outline-blue";
  return (
    <nav aria-label="Pagination" className={cn("flex items-center gap-3 font-mono text-[0.7rem] text-body tabular-nums", className)}>
      <span>Rows {from}-{Math.min(total, page * pageSize)} of {total.toLocaleString("en-US")}</span>
      <span className="ml-auto" />
      <button type="button" className={btn} disabled={page <= 1} onClick={() => onChange(page - 1)}>Prev</button>
      <span aria-current="page">Page {page} of {pages}</span>
      <button type="button" className={btn} disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</button>
    </nav>
  );
}
