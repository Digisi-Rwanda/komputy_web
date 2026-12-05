"use client";
// Adapter from the old app's ui-kit API (copied staff console) onto this project's atoms and molecules.
// shortcut: the platform screens keep their old prop shapes; rewrite them natively when the console is redesigned.
import * as D from "@radix-ui/react-dialog";
import Link from "next/link";
import { useMemo, type ReactNode } from "react";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Tone } from "@/types/ui";
import { Button as AppButton } from "../atoms/Button";
import { Input as AppInput, Select as AppSelect, Textarea as AppTextarea, Switch as AppSwitch, Checkbox as AppCheckbox, SearchInput } from "../atoms/Field";
import { Avatar as AppAvatar, ProgressBar as AppProgress, Skeleton } from "../atoms/Misc";
import { Floating } from "../atoms/Frame";
import { Segmented, FacetMenu, FilterChip } from "../molecules/Controls";
import { EmptyState as AppEmpty } from "../molecules/Cards";
import { ConfirmModal as AppConfirm, Overlay, Popover as AppPopover } from "../molecules/Overlays";
import { toast as appToast } from "../molecules/Toast";
import { Sparkline } from "../charts/Small";

export { Skeleton };

export const TABS = { platformWorkspace: ["summary", "services", "members", "usage", "requests", "support-access", "audit"] } as const;

export const toast = Object.assign((m: string) => appToast(m), {
  success: (m: string, o?: { description?: string }) => appToast(o?.description ? `${m}. ${o.description}` : m),
  error: (m: string) => appToast(m, 5000),
  info: (m: string) => appToast(m),
  message: (m: string) => appToast(m),
});

export const showCode = (code: string | null | undefined): string => (code ?? "").replace(/-(?=[A-Z0-9])/g, " ");

export function download(name: string, text: string, type = "text/csv;charset=utf-8") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// ---- form atoms

export type ButtonProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  variant?: "primary" | "brand" | "secondary" | "outline" | "success" | "danger" | "danger-outline"; size?: string;
  text?: ReactNode; icon?: ReactNode; right?: ReactNode; loading?: boolean; disabledTooltip?: ReactNode; shortcut?: string; children?: ReactNode;
};
const VARIANT = { primary: "primary", brand: "primary", success: "primary", secondary: "secondary", outline: "ghost", danger: "danger", "danger-outline": "danger" } as const;
export function Button({ variant = "primary", text, icon, right, children, disabledTooltip, shortcut: _s, size: _z, className, ...rest }: ButtonProps) {
  return (
    <AppButton variant={VARIANT[variant]} disabledReason={rest.disabled ? disabledTooltip : undefined} className={cn("w-fit", className)} {...rest}>
      {icon}{text ?? children}{right}
    </AppButton>
  );
}

type Err = { error?: string };
export const Input = ({ error, className, ...p }: React.InputHTMLAttributes<HTMLInputElement> & Err) => (
  <span className="grid gap-1"><AppInput aria-invalid={!!error} className={className} {...p} />{error && <span className="font-ui text-xs text-bad">{error}</span>}</span>
);
export const Select = ({ error: _e, ...p }: React.SelectHTMLAttributes<HTMLSelectElement> & Err) => <AppSelect {...p} />;
export const Textarea = (p: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => <AppTextarea {...p} />;

export function Switch({ checked = false, fn, disabled, className, ...p }: { checked?: boolean; fn?: (v: boolean) => void; disabled?: boolean; className?: string; "aria-label"?: string }) {
  return <AppSwitch checked={checked} onChange={(v) => fn?.(v)} disabled={disabled} label={p["aria-label"] ?? "Toggle"} className={className} />;
}
export function Checkbox({ checked, onCheckedChange, ...p }: { checked?: boolean; onCheckedChange?: (v: boolean) => void; disabled?: boolean; id?: string; className?: string }) {
  return <AppCheckbox checked={!!checked} onChange={(e) => onCheckedChange?.(e.target.checked)} {...p} />;
}
export function SearchBox({ value, onValueChange, shortcut: _s, className, ...p }: { value: string; onValueChange: (v: string) => void; shortcut?: string | null; className?: string; placeholder?: string; "aria-label"?: string }) {
  return <SearchInput kbd="" value={value} onChange={(e) => onValueChange(e.target.value)} className={className} {...p} />;
}

// ---- display

const TONE_STATUS: Record<Tone, string> = {
  positive: "bg-s1-wash text-s1-ink border-s1/30", warning: "bg-s2-wash text-s2-ink border-s2/30", negative: "bg-s3-wash text-s3-ink border-s3/30",
  info: "bg-wash text-blue border-line-blue", neutral: "bg-off-wash text-body border-line",
};
export function ToneBadge({ tone, children }: { tone: Tone; children: ReactNode; icon?: null }) {
  return <span className={cn("inline-flex h-6 items-center border px-2 font-mono text-[0.68rem] tracking-[0.05em] whitespace-nowrap uppercase", TONE_STATUS[tone])}>{children}</span>;
}
export const Avatar = ({ identifier, className }: { identifier: string; imageUrl?: string | null; className?: string }) => <AppAvatar name={identifier} size={28} tone="grey" className={className} />;
export const ProgressBar = ({ value = 0, max = 100, className }: { value?: number; max?: number; className?: string }) => <AppProgress value={max ? (value / max) * 100 : 0} className={className} />;
export const MiniAreaChart = ({ data }: { data: { date: Date; value: number }[]; showEndDot?: boolean }) => (
  <Sparkline values={data.map((d) => d.value)} width={320} height={96} label="Trend" />
);

export function StatCard({ label, value, icon, className }: { label: ReactNode; value: ReactNode; icon?: ReactNode; className?: string; delta?: number; sparkline?: unknown; sparklineClassName?: string; loading?: boolean }) {
  return (
    <div className={cn("flex flex-col gap-2 border border-line-2 bg-white p-4", className)}>
      <span className="flex items-center justify-between font-mono text-[0.68rem] tracking-[0.06em] text-subtle uppercase">{label}{icon}</span>
      <span className="font-ui text-2xl text-ink tabular-nums">{value}</span>
    </div>
  );
}

export const EmptyState = ({ icon, title, description, children, className }: { icon: React.ComponentType<{ className?: string; strokeWidth?: number }>; title: string; description?: ReactNode; children?: ReactNode; className?: string; learnMore?: string }) => (
  <AppEmpty icon={icon} title={title} actions={children} className={className}>{description}</AppEmpty>
);

type Crumb = { name: string; href?: string };
export function PageShell({ title, description, breadcrumbs, actions, tabs, activeTab, back, children }: { title: ReactNode; description?: ReactNode; breadcrumbs?: Crumb[]; actions?: ReactNode; tabs?: { name: string; href: string }[]; activeTab?: string; back?: { href: string; label: string } | false; children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6">
      <header className="flex flex-col gap-3">
        {back ? (
          <Link href={back.href} className="flex w-fit items-center gap-1 font-mono text-[0.7rem] tracking-[0.05em] text-body uppercase hover:text-ink"><ChevronLeft className="size-3.5" />{back.label}</Link>
        ) : breadcrumbs?.length ? (
          <nav aria-label="Breadcrumb" className="flex flex-wrap gap-1.5 font-mono text-[0.7rem] tracking-[0.05em] text-subtle uppercase">
            {breadcrumbs.map((b, i) => <span key={i} className="flex gap-1.5">{i > 0 && <span aria-hidden>/</span>}{b.href ? <Link href={b.href} className="hover:text-ink">{b.name}</Link> : <span className="text-body">{b.name}</span>}</span>)}
          </nav>
        ) : null}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-ui text-2xl text-ink">{title}</h1>
            {description && <p className="mt-1 font-ui text-sm text-body">{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
        {tabs && (
          <nav aria-label="Sections" className="flex gap-1 overflow-x-auto border-b border-line">
            {tabs.map((t) => (
              <Link key={t.href} href={t.href} aria-current={t.name === activeTab ? "page" : undefined}
                className={cn("-mb-px border-b-2 px-3 py-2 font-ui text-sm whitespace-nowrap", t.name === activeTab ? "border-blue text-ink" : "border-transparent text-body hover:text-ink")}>{t.name}</Link>
            ))}
          </nav>
        )}
      </header>
      {children}
    </div>
  );
}

export function ToggleGroup({ options, selected, selectAction, className }: { options: { value: string; label: ReactNode; badge?: ReactNode }[]; selected: string | null; selectAction?: (v: string) => void; className?: string }) {
  return (
    <Segmented className={className} value={selected ?? ""} onChange={(v) => selectAction?.(v)}
      items={options.map((o) => ({ value: o.value, label: <span className="flex items-center gap-1.5">{o.label}{o.badge}</span> }))} />
  );
}

// ---- overlays

type OpenProps = { open?: boolean; defaultOpen?: boolean; onOpenChange?: (o: boolean) => void };
export function ModalShell({ className, children, ...o }: OpenProps & { className?: string; children: ReactNode }) {
  return (
    <D.Root {...o}>
      <D.Portal>
        <Overlay />
        <D.Content className="fixed top-1/2 left-1/2 z-50 w-[calc(100vw-2rem)] max-w-lg -translate-1/2 outline-none" aria-describedby={undefined}>
          <Floating className={cn("max-h-[90dvh] overflow-y-auto motion-safe:animate-pop-in", className)}>{children}</Floating>
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
export const ModalHeader = ({ title, description, className }: { title: ReactNode; description?: ReactNode; className?: string }) => (
  <div className={cn("border-b border-line px-5 py-4", className)}>
    <D.Title className="font-ui text-base font-medium text-ink">{title}</D.Title>
    {description && <D.Description className="mt-1 font-ui text-sm text-body">{description}</D.Description>}
  </div>
);
export const ModalFooter = ({ className, children }: { className?: string; children: ReactNode }) => (
  <div className={cn("flex justify-end gap-2 border-t border-line px-5 py-3", className)}>{children}</div>
);

export function ConfirmModal({ open, onOpenChange, title, description, confirmText = "Confirm", cancelText = "Cancel", variant, onConfirm }: OpenProps & { title: ReactNode; description?: ReactNode; confirmText?: string; cancelText?: string; variant?: "primary" | "danger"; onConfirm: () => unknown }) {
  return <AppConfirm open={open} onOpenChange={onOpenChange} title={title} description={description} confirmLabel={confirmText} cancelLabel={cancelText} danger={variant === "danger"} onConfirm={() => void onConfirm()} />;
}

function SheetRoot({ open, onOpenChange, children }: OpenProps & { nested?: boolean; children: ReactNode }) {
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <D.Portal>
        <Overlay />
        <D.Content className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[480px] flex-col overflow-y-auto border-l border-line-2 bg-white outline-none motion-safe:animate-sheet-in">{children}</D.Content>
      </D.Portal>
    </D.Root>
  );
}
export const Sheet = Object.assign(SheetRoot, {
  Title: ({ children }: { children: ReactNode }) => <D.Title className="font-ui text-base font-medium text-ink">{children}</D.Title>,
  Description: ({ children }: { children: ReactNode }) => <D.Description className="font-ui text-sm text-body">{children}</D.Description>,
  Close: D.Close,
});

/** Controlled props kept for source compatibility; the app popover manages its own open state. */
export function Popover({ content, align, children }: { content: ReactNode; align?: "start" | "center" | "end"; openPopover?: boolean; setOpenPopover?: (o: boolean) => void; children: ReactNode }) {
  return <AppPopover trigger={children} align={align} className="p-1">{content}</AppPopover>;
}
export function MenuItem({ variant, disabled, onClick, children }: { variant?: "default" | "danger"; disabled?: boolean; onClick?: () => void; children: ReactNode }) {
  return (
    <button type="button" disabled={disabled} onClick={onClick}
      className={cn("flex h-8 w-full items-center px-3 text-left font-ui text-[0.82rem] hover:bg-wash disabled:text-subtle", variant === "danger" ? "text-bad" : "text-ink")}>{children}</button>
  );
}

// ---- filters (old composed/filter shape)

export type ActiveFilter = { key: string; values: string[]; operator: "IS" | "IS_NOT" | "IS_ONE_OF" | "IS_NOT_ONE_OF" };
type Filter = { key: string; label: string; icon?: unknown; options: { value: string; label: string }[] | null };
type FilterProps = { filters: Filter[]; activeFilters?: ActiveFilter[]; onSelect: (k: string, v: string | string[]) => void; onRemove: (k: string, v: string) => void; onRemoveFilter?: (k: string) => void; onRemoveAll?: () => void; className?: string };

export function FilterSelect({ filters, activeFilters = [], onSelect, onRemoveFilter, className }: FilterProps) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {filters.map((f) => (
        <FacetMenu key={f.key} label={f.label} options={f.options ?? []} selected={activeFilters.find((a) => a.key === f.key)?.values ?? []}
          onChange={(v: string[]) => (v.length ? onSelect(f.key, v) : onRemoveFilter?.(f.key))} />
      ))}
    </div>
  );
}
export function FilterList({ filters, activeFilters = [], onRemove, onRemoveAll }: FilterProps) {
  if (!activeFilters.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {activeFilters.flatMap((a) => {
        const f = filters.find((x) => x.key === a.key);
        return a.values.map((v) => <FilterChip key={a.key + v} label={f?.label ?? a.key} value={f?.options?.find((o) => o.value === v)?.label ?? v} onRemove={() => onRemove(a.key, v)} />);
      })}
      {onRemoveAll && <button type="button" onClick={onRemoveAll} className="font-mono text-[0.68rem] tracking-[0.05em] text-body uppercase hover:text-ink">Clear all</button>}
    </div>
  );
}

// ---- table (old composed/table: useTable + <Table {...props} table={table} />)

type Row<T> = { original: T; id: string };
export type ColumnDef<T> = { id: string; header: ReactNode; accessorKey?: keyof T & string; size?: number; minSize?: number; maxSize?: number; meta?: unknown; cell?: (c: { row: Row<T> }) => ReactNode };
type UseTable<T> = {
  data: T[]; columns: ColumnDef<T>[]; loading?: boolean; error?: string; getRowId: (r: T) => string;
  onRowClick?: (r: Row<T>) => void; resourceName?: (plural: boolean) => string; emptyState?: ReactNode;
  rowProps?: (r: Row<T>) => { className?: string };
  [k: string]: unknown;
};
export function useTable<T>(p: UseTable<T>) {
  const rows = useMemo(() => p.data.map((d) => ({ original: d, id: p.getRowId(d) })), [p]);
  return { table: { rows, columns: p.columns }, loading: p.loading, error: p.error, onRowClick: p.onRowClick, emptyState: p.emptyState, rowProps: p.rowProps };
}
export function Table<T>({ table, loading, error, onRowClick, emptyState, rowProps }: ReturnType<typeof useTable<T>>) {
  if (loading) return <Skeleton className="h-48 w-full" />;
  if (error) return <p className="border border-dashed border-line-2 px-4 py-8 text-center font-ui text-sm text-bad">{error}</p>;
  if (!table.rows.length) return <div className="border border-line-2">{emptyState}</div>;
  return (
    <div className="overflow-x-auto border border-line-2">
      <table className="w-full font-ui text-sm">
        <thead className="bg-fill">
          <tr>{table.columns.map((c) => <th key={c.id} className="h-9 px-3 text-left font-mono text-[0.66rem] font-medium tracking-[0.06em] whitespace-nowrap text-subtle uppercase" style={c.size ? { width: c.size } : undefined}>{c.header}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-line">
          {table.rows.map((r) => (
            <tr key={r.id} onClick={onRowClick ? (e) => !(e.target as HTMLElement).closest("a,button,input,select") && onRowClick(r) : undefined}
              className={cn("align-middle text-body", onRowClick && "cursor-pointer hover:bg-wash", rowProps?.(r).className)}>
              {table.columns.map((c) => <td key={c.id} className="px-3 py-2.5">{c.cell ? c.cell({ row: r }) : String(c.accessorKey ? (r.original[c.accessorKey] ?? "") : "")}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
