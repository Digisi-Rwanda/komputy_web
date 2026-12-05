"use client";
import { useState } from "react";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { cn } from "@/lib/cn";
import { IconBox } from "../atoms/Misc";
import { Floating } from "../atoms/Frame";

type Icon = React.ComponentType<{ className?: string; strokeWidth?: number }>;

/** KPI card. Default = icon box + label + caption + big value + footer (P01 cell 5 top).
 *  `stage` swaps the icon for a solid stage square (cell 5 middle). */
export function KpiCard({ icon, stage, label, caption, value, footer, className }: { icon?: Icon; stage?: "s1" | "s2" | "s3" | "off"; label: React.ReactNode; caption?: React.ReactNode; value: React.ReactNode; footer?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex gap-3 border border-line bg-white p-4", className)}>
      {stage ? <span aria-hidden className={cn("size-7 shrink-0", { s1: "bg-s1", s2: "bg-s2", s3: "bg-s3", off: "bg-off" }[stage])} /> : icon && <IconBox icon={icon} size={28} />}
      <div className="min-w-0 flex-1 font-ui">
        <p className="text-sm text-ink">{label}</p>
        {caption && <p className="mt-0.5 text-xs text-subtle tabular-nums">{caption}</p>}
        <p className="mt-1 font-display text-[1.6rem] leading-tight tracking-[-0.03em] text-ink tabular-nums">{value}</p>
        {footer && <div className="mt-1 text-xs text-body">{footer}</div>}
      </div>
    </div>
  );
}

const BANNER = {
  info: ["bg-wash border-line-blue", "text-blue", Info],
  danger: ["bg-s3-wash border-s3/30", "text-bad", AlertTriangle],
  success: ["bg-s1-wash border-s1/30", "text-s1", CheckCircle2],
  warning: ["bg-s2-wash border-s2/30", "text-s2", AlertTriangle],
} as const;

/** Info / danger / success / warning banner. Closable when onClose is given or `closable` is set. */
export function Banner({ tone = "info", children, action, onClose, closable, className }: { tone?: keyof typeof BANNER; children: React.ReactNode; action?: React.ReactNode; onClose?: () => void; closable?: boolean; className?: string }) {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  const [box, ic, I] = BANNER[tone];
  return (
    <div role={tone === "danger" ? "alert" : "status"} className={cn("flex min-h-11 items-center gap-3 border px-3.5 py-2 font-ui text-sm text-body", box, className)}>
      <I aria-hidden strokeWidth={1.5} className={cn("size-[18px] shrink-0", ic)} />
      <div className="flex-1 [&_b]:font-medium [&_b]:text-ink">{children}</div>
      {action}
      {(onClose || closable) && (
        <button type="button" aria-label="Dismiss" onClick={() => (setOpen(false), onClose?.())} className="grid size-7 place-items-center text-body hover:text-ink focus-visible:outline-2 focus-visible:outline-blue">
          <X strokeWidth={1.5} className="size-4" />
        </button>
      )}
    </div>
  );
}

/** "14 passed · 2 to review · 0 blocking" strip; tone follows the worst count. */
export function SummaryStrip({ passed, review, blocking, children, className }: { passed: number; review: number; blocking: number; children?: React.ReactNode; className?: string }) {
  const tone = blocking ? "red" : review ? "amber" : "green";
  const box = { red: "bg-s3-wash border-s3/30", amber: "bg-s2-wash border-s2/30", green: "bg-s1-wash border-s1/30" }[tone];
  const I = { red: XCircle, amber: AlertTriangle, green: CheckCircle2 }[tone];
  return (
    <div className={cn("flex flex-wrap items-center gap-x-4 gap-y-1 border px-4 py-3 font-ui text-sm", box, className)}>
      <I aria-hidden strokeWidth={1.5} className={cn("size-5", { red: "text-bad", amber: "text-s2", green: "text-s1" }[tone])} />
      <p className="text-ink tabular-nums">
        <b className="font-medium">{passed}</b> passed · <b className={cn("font-medium", review && "text-s2-ink")}>{review}</b> to review · <b className={cn("font-medium", blocking && "text-bad")}>{blocking}</b> blocking
      </p>
      {children && <p className="ml-auto text-body">{children}</p>}
    </div>
  );
}

export function EmptyState({ icon, title, children, actions, className }: { icon: Icon; title: React.ReactNode; children?: React.ReactNode; actions?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center px-6 py-10 text-center font-ui", className)}>
      <IconBox icon={icon} size={40} tone="blue" />
      <h3 className="mt-4 text-lg text-ink">{title}</h3>
      {children && <p className="mt-1.5 max-w-sm text-sm text-body">{children}</p>}
      {actions && <div className="mt-5 flex flex-wrap justify-center gap-2">{actions}</div>}
    </div>
  );
}

/** One row for notifications, activity and members. `unread` adds the blue square dot. */
export function ListRow({ lead, title, sub, action, unread, className }: { lead?: React.ReactNode; title: React.ReactNode; sub?: React.ReactNode; action?: React.ReactNode; unread?: boolean; className?: string }) {
  return (
    <div className={cn("flex items-center gap-3 border-b border-line py-3 font-ui last:border-b-0", className)}>
      <span aria-label={unread ? "Unread" : undefined} className={cn("size-1.5 shrink-0", unread ? "bg-blue" : "bg-transparent")} />
      {lead}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-ink">{title}</p>
        {sub && <p className="mt-0.5 truncate text-xs text-subtle tabular-nums">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

/** Floating bar shown while rows are selected. */
export function BulkBar({ count, children, onClear, className }: { count: number; children: React.ReactNode; onClear: () => void; className?: string }) {
  if (!count) return null;
  return (
    <div role="toolbar" aria-label="Bulk actions" className={cn("motion-safe:animate-pop-in", className)}>
      <Floating className="flex items-center gap-2 bg-tile py-1.5 pr-1.5 pl-4 text-white">
        <span className="mr-2 font-mono text-[0.72rem] tracking-[0.05em] uppercase tabular-nums">{count} selected</span>
        {children}
        <button type="button" aria-label="Clear selection" onClick={onClear} className="grid size-8 place-items-center text-white/70 hover:text-white focus-visible:outline-2 focus-visible:outline-blue-soft">
          <X strokeWidth={1.5} className="size-4" />
        </button>
      </Floating>
    </div>
  );
}
