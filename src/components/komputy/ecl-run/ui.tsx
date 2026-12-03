"use client";

import { useState, type ReactNode } from "react";
import { download, toCsv } from "@/lib/csv";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover } from "@/components/ui/popover";
import { Banner } from "@/components/blocks/dashboard/banner";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import { cn } from "@/lib/utils";
import type { RunStatus, Stage } from "@/types/domain";
import type { Tone } from "@/types/ui";

export const card = "rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5";
export const th =
  "whitespace-nowrap px-4 py-2.5 text-xs font-medium text-content-subtle";
export const td = "px-4 py-2.5";

export function Section({
  title,
  actions,
  children,
  className,
}: {
  title: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("flex flex-col gap-3", className)}>
      <div className="flex items-center gap-2">
        <h2 className="text-base font-display font-medium tracking-[-0.01em] text-content-emphasis">
          {title}
        </h2>
        {actions && <div className="ml-auto flex gap-2">{actions}</div>}
      </div>
      {children}
    </section>
  );
}

export function Metric({
  label,
  value,
  meta,
  dot,
}: {
  label: ReactNode;
  value: ReactNode;
  meta?: ReactNode;
  dot?: Stage;
}) {
  return (
    <div className={cn(card, "flex flex-col gap-1 p-4")}>
      <p className="flex items-center gap-1.5 text-sm text-content-subtle">
        {dot && (
          <span
            aria-hidden
            className={cn("size-2 rounded-full", STAGE_BG[dot])}
          />
        )}
        {label}
      </p>
      <p className="text-xl font-semibold tabular-nums text-content-emphasis">
        {value}
      </p>
      {meta && <p className="text-xs text-content-subtle">{meta}</p>}
    </div>
  );
}

/** Large headline number at the top of summary and portfolio views. */
export function Hero({
  label,
  currency,
  value,
  sub,
  delta,
}: {
  label: ReactNode;
  currency: string;
  value: ReactNode;
  sub?: ReactNode;
  delta?: ReactNode;
}) {
  return (
    <div className={cn(card, "flex flex-col gap-1 p-5")}>
      <p className="text-sm text-content-subtle">{label}</p>
      <p className="flex flex-wrap items-baseline gap-2">
        <span className="text-sm text-content-subtle">{currency}</span>
        <span className="font-display text-3xl font-semibold tabular-nums text-content-emphasis">
          {value}
        </span>
        {delta}
      </p>
      {sub && <p className="text-sm text-content-subtle">{sub}</p>}
    </div>
  );
}

export function Kv({
  items,
  columns = 2,
  className,
}: {
  items: [ReactNode, ReactNode][];
  columns?: 1 | 2 | 3;
  className?: string;
}) {
  return (
    <dl
      className={cn(
        "grid gap-x-6 gap-y-3",
        columns === 3
          ? "sm:grid-cols-3"
          : columns === 2
            ? "sm:grid-cols-2"
            : "",
        className,
      )}
    >
      {items.map(([k, v], i) => (
        <div key={i} className="flex flex-col gap-0.5">
          <dt className="text-xs text-content-subtle">{k}</dt>
          <dd className="text-sm text-content-emphasis">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

// Stage scale tuned to the theme: teal, warm amber, soft coral (same meaning, calmer than raw warning/error fills).
export const STAGE_BG: Record<Stage, string> = {
  1: "bg-brand-400",
  2: "bg-amber-400",
  3: "bg-red-400",
};
export const STAGE_FILL: Record<Stage, string> = {
  1: "fill-brand-400",
  2: "fill-amber-400",
  3: "fill-red-400",
};

export function StagePill({ stage }: { stage: Stage }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-border-subtle px-1.5 py-0.5 text-xs text-content-default">
      <span
        aria-hidden
        className={cn("size-1.5 rounded-full", STAGE_BG[stage])}
      />
      Stage {stage}
    </span>
  );
}

const STATUS: Record<RunStatus, [Tone, string]> = {
  draft: ["neutral", "Draft"],
  validating: ["info", "Validating"],
  ready: ["info", "Ready to compute"],
  computing: ["info", "Computing"],
  failed: ["negative", "Failed"],
  "needs-review": ["warning", "Awaiting sign off"],
  returned: ["warning", "Returned"],
  "signed-off": ["positive", "Signed off"],
  archived: ["neutral", "Archived"],
};
export function RunStatusBadge({ status }: { status: RunStatus }) {
  const [tone, label] = STATUS[status];
  return <ToneBadge tone={tone}>{label}</ToneBadge>;
}

/** Signed change, red when ECL grows (more provision). */
export function DeltaText({
  value,
  suffix = "",
}: {
  value: number;
  suffix?: string;
}) {
  const s = `${Math.abs(value * 100).toFixed(1)} %`;
  return (
    <span
      className={cn(
        "text-sm tabular-nums",
        value > 0
          ? "text-content-error"
          : value < 0
            ? "text-content-success"
            : "text-content-subtle",
      )}
    >
      {value < 0 ? `(${s})` : `+${s}`}
      {suffix}
    </span>
  );
}

/** CSV export menu: downloads the rows on screen (built client side). */
export function ExportMenu({ name, rows }: { name: string; rows: () => (string | number | null)[][] }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover
      openPopover={open}
      setOpenPopover={setOpen}
      align="end"
      content={
        <div className="grid w-40 p-1">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              download(`${name}.csv`, toCsv(rows()));
            }}
            className="rounded-md px-2.5 py-1.5 text-left text-sm text-content-default hover:bg-bg-muted"
          >
            CSV
          </button>
        </div>
      }
    >
      <Button
        size="sm"
        variant="secondary"
        icon={<Download className="size-4" />}
        text="Export"
        className="w-fit"
      />
    </Popover>
  );
}

/** Pill filter with counts (category / severity switches). */
export function Pills({
  value,
  onChange,
  options,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string; count?: number }[];
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-lg border px-2.5 py-1 text-sm transition-colors",
            value === o.value
              ? "border-brand-200 bg-brand-50 text-brand-700"
              : "border-transparent text-content-subtle hover:bg-bg-muted",
          )}
        >
          {o.label}
          {o.count != null && (
            <span className="ml-1.5 tabular-nums text-content-subtle">
              {o.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

/** Query states for ECL pages: skeleton while pending, banner on error, otherwise nothing (render the data). */
export function QueryState({ q, height = "h-64" }: { q: { isPending: boolean; error: Error | null }; height?: string }) {
  if (q.error) return <Banner variant="error" title={q.error.message} />;
  if (q.isPending) return <div className={cn(height, "animate-pulse rounded-xl bg-bg-subtle")} />;
  return null;
}
