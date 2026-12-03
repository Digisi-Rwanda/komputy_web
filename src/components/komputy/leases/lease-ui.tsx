"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { EmptyState } from "@/components/composed/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import type { ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { LeaseStatus } from "@/types/domain";
import type { Tone } from "@/types/ui";

export const LEASE_STATUS: Record<LeaseStatus, [Tone, string]> = {
  draft: ["neutral", "Draft"],
  submitted: ["info", "Submitted"],
  approved: ["positive", "Approved"],
  modified: ["info", "Modified"],
  expiring: ["warning", "Expiring"],
  terminated: ["neutral", "Terminated"],
};

/** Next Link styled as a dub button (Button itself renders a <button>). */
export function LinkButton({
  href,
  children,
  variant = "primary",
  icon,
  className,
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "outline" | "brand";
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        buttonVariants({ variant }),
        "inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap rounded-lg border px-3 text-sm",
        className,
      )}
    >
      {icon}
      {children}
    </Link>
  );
}

export function Card({
  title,
  actions,
  children,
  className,
}: {
  title?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5 p-5",
        className,
      )}
    >
      {(title || actions) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-sm font-display font-medium tracking-[-0.01em] text-content-emphasis">
            {title}
          </h2>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function Kpi({
  label,
  value,
  meta,
  hero,
}: {
  label: ReactNode;
  value: ReactNode;
  meta?: ReactNode;
  hero?: boolean;
}) {
  return (
    <div className="rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5 p-4">
      <p className="text-xs font-medium text-content-subtle">{label}</p>
      <p
        className={cn(
          "mt-1 font-display font-semibold tabular-nums text-content-emphasis",
          hero ? "text-3xl" : "text-xl",
        )}
      >
        {value}
      </p>
      {meta && <p className="mt-1 text-xs text-content-subtle">{meta}</p>}
    </div>
  );
}

export function KeyValue({
  items,
  columns = 1,
}: {
  items: [ReactNode, ReactNode][];
  columns?: 1 | 2;
}) {
  return (
    <dl
      className={cn(
        "grid gap-x-6 gap-y-3 text-sm",
        columns === 2 && "sm:grid-cols-2",
      )}
    >
      {items.map(([k, v], i) => (
        <div key={i} className="flex flex-col gap-0.5">
          <dt className="text-xs text-content-subtle">{k}</dt>
          <dd className="text-content-emphasis">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Field({
  label,
  id,
  help,
  error,
  children,
  className,
}: {
  label: ReactNode;
  id: string;
  help?: ReactNode;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={id} className="text-sm font-medium text-content-emphasis">
        {label}
      </Label>
      {children}
      {error ? (
        <p role="alert" className="text-xs text-content-error">
          {error}
        </p>
      ) : (
        help && <p className="text-xs text-content-subtle">{help}</p>
      )}
    </div>
  );
}

/** Read-only numeric table in the dub style. `align` marks right-aligned columns. */
export function DataGrid({
  caption,
  head,
  rows,
  right = [],
  foot,
  className,
  rowClassName,
}: {
  caption: string;
  head: string[];
  rows: ReactNode[][];
  right?: number[];
  foot?: ReactNode[];
  className?: string;
  rowClassName?: (i: number) => string | undefined;
}) {
  const al = (j: number) => (right.includes(j) ? "text-right" : "text-left");
  return (
    <div
      className={cn(
        "overflow-auto rounded-xl border border-border-subtle",
        className,
      )}
    >
      <table className="w-full min-w-[560px] text-sm tabular-nums">
        <caption className="sr-only">{caption}</caption>
        <thead className="sticky top-0 bg-bg-muted">
          <tr>
            {head.map((h, j) => (
              <th
                key={h}
                scope="col"
                className={cn(
                  "px-4 py-2 text-xs font-medium text-content-subtle",
                  al(j),
                )}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr
              key={i}
              className={cn("border-t border-border-subtle", rowClassName?.(i))}
            >
              {r.map((c, j) => (
                <td
                  key={j}
                  className={cn("px-4 py-2 text-content-default", al(j))}
                >
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {foot && (
          <tfoot>
            <tr className="border-t border-border-default font-medium text-content-emphasis">
              {foot.map((c, j) => (
                <td key={j} className={cn("px-4 py-2", al(j))}>
                  {c}
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}

/** Horizontal waterfall (opening, movements, closing) built from plain bars. */
export function Waterfall({
  steps,
  format,
}: {
  steps: { label: string; value: number; kind?: "total" }[];
  format: (n: number) => string;
}) {
  const max = Math.max(...steps.map((s) => Math.abs(s.value)));
  return (
    <ul className="flex flex-col gap-2.5">
      {steps.map((s) => (
        <li key={s.label} className="flex items-center gap-3 text-sm">
          <span className="w-28 shrink-0 text-content-subtle">{s.label}</span>
          <span className="h-3 flex-1 rounded-full bg-bg-muted">
            <span
              className={cn(
                "block h-full rounded-full",
                s.kind === "total"
                  ? "bg-brand-600"
                  : s.value < 0
                    ? "bg-content-error"
                    : "bg-brand-300",
              )}
              style={{ width: `${(Math.abs(s.value) / max) * 100}%` }}
            />
          </span>
          <span className="w-32 text-right tabular-nums text-content-emphasis">
            {format(s.value)}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Loading skeleton / error state for a query; renders children once data is in. */
export function QueryState({ q, children, className = "h-64" }: { q: { isPending: boolean; isError: boolean; error: Error | null }; children: ReactNode; className?: string }) {
  if (q.isPending) return <Skeleton className={cn("rounded-xl", className)} />;
  if (q.isError)
    return <EmptyState icon={AlertTriangle} title="Couldn't load this" description={q.error?.message ?? "Try again in a moment."} className="rounded-xl border border-border-subtle py-12" />;
  return <>{children}</>;
}

/** Display-only float for bars and charts. */
export const num = (s: string | null | undefined) => { const n = Number(s); return Number.isFinite(n) ? n : 0; };

/** Backend asset class keys → labels (domain/leases ASSET_LABELS). */
export const ASSET_CLASSES: [string, string][] = [["property", "Property"], ["vehicles", "Vehicles"], ["equipment", "Equipment"], ["it", "IT equipment"], ["land", "Land"]];
