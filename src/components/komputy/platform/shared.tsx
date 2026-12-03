"use client";

import { useState, type ReactNode } from "react";
import { MoreHorizontal } from "lucide-react";
import { ToneBadge } from "@/components/komputy/shared/tone-badge";
import { Popover } from "@/components/ui/popover";
import { MenuItem } from "@/components/ui/menu-item";
import type { ActiveFilter } from "@/components/composed/filter/types";
import type { ServiceState } from "@/types/domain";
import type { Tone } from "@/types/ui";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ModalFooter, ModalHeader, ModalShell } from "@/components/blocks/modals/modal-shell";
import { Skeleton } from "@/components/ui/skeleton";

export const STATE: Record<ServiceState, [Tone, string]> = {
  active: ["positive", "Active"],
  trial: ["warning", "Trial"],
  "trial-expired": ["neutral", "Trial expired"],
  suspended: ["negative", "Suspended"],
  expired: ["neutral", "Expired"],
  requested: ["info", "Requested"],
  locked: ["neutral", "Locked"],
  "coming-soon": ["neutral", "Coming soon"],
};
export const SvcBadge = ({
  svc,
  state,
}: {
  svc: string;
  state: ServiceState;
}) => (
  <ToneBadge tone={STATE[state][0]}>
    {svc} {STATE[state][1]}
  </ToneBadge>
);
export const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
export const STAGE_TONE = (s: string): Tone =>
  s === "won" ? "positive" : s === "lost" ? "neutral" : "info";

export function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label
      className={cn(
        "flex flex-col gap-1.5 text-sm font-medium text-content-emphasis",
        className,
      )}
    >
      {label}
      {children}
    </label>
  );
}

export function Panel({
  title,
  action,
  children,
  className,
}: {
  title?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "flex flex-col gap-4 rounded-[20px] bg-bg-default shadow-card ring-1 ring-navy-900/5 p-5",
        className,
      )}
    >
      {(title || action) && (
        <div className="flex items-center justify-between gap-3">
          {title && (
            <h2 className="text-base font-display font-medium tracking-[-0.01em] text-content-emphasis">
              {title}
            </h2>
          )}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export const Empty = ({ children }: { children: ReactNode }) => (
  <p className="rounded-xl border border-dashed border-border-subtle px-4 py-8 text-center text-sm text-content-subtle">
    {children}
  </p>
);

export interface RowAction {
  label: string;
  onSelect: () => void;
  danger?: boolean;
  disabled?: boolean;
}
export function RowMenu({
  label,
  items,
}: {
  label: string;
  items: RowAction[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <Popover
      openPopover={open}
      setOpenPopover={setOpen}
      align="end"
      content={
        <div className="flex w-56 flex-col p-1">
          {items.map((i) => (
            <MenuItem
              key={i.label}
              variant={i.danger ? "danger" : "default"}
              disabled={i.disabled}
              onClick={() => {
                setOpen(false);
                i.onSelect();
              }}
            >
              {i.label}
            </MenuItem>
          ))}
        </div>
      }
    >
      <button
        type="button"
        aria-label={label}
        className="inline-flex size-8 items-center justify-center rounded-lg border border-transparent text-content-subtle hover:border-border-subtle hover:bg-bg-muted"
      >
        <MoreHorizontal className="size-4" />
      </button>
    </Popover>
  );
}

/** Local state in the shape composed/filter expects. */
export function useFilterState(initial: ActiveFilter[] = []) {
  const [active, setActive] = useState<ActiveFilter[]>(initial);
  const op = (n: number): ActiveFilter["operator"] =>
    n > 1 ? "IS_ONE_OF" : "IS";
  return {
    active,
    has: (key: string, value: string) => {
      const f = active.find((x) => x.key === key);
      return !f || f.values.includes(value);
    },
    onSelect: (key: string, value: string | string[]) =>
      setActive((prev) => {
        const ex = prev.find((f) => f.key === key);
        const values = Array.isArray(value)
          ? value
          : ex
            ? [...new Set([...ex.values, value])]
            : [value];
        const next = { key, values, operator: op(values.length) };
        return ex
          ? prev.map((f) => (f.key === key ? next : f))
          : [...prev, next];
      }),
    onRemove: (key: string, value: string) =>
      setActive((prev) =>
        prev.flatMap((f) => {
          if (f.key !== key) return [f];
          const values = f.values.filter((v) => v !== value);
          return values.length
            ? [{ ...f, values, operator: op(values.length) }]
            : [];
        }),
      ),
    onRemoveFilter: (key: string) =>
      setActive((prev) => prev.filter((f) => f.key !== key)),
    onRemoveAll: () => setActive([]),
  };
}

/** Confirm dialog that requires a logged reason of at least `min` characters. */
export function ReasonModal({ open, onOpenChange, title, description, label = "Reason (required, logged)", min = 3, confirmText, danger, placeholder, onConfirm }: { open: boolean; onOpenChange: (o: boolean) => void; title: ReactNode; description?: ReactNode; label?: string; min?: number; confirmText: string; danger?: boolean; placeholder?: string; onConfirm: (reason: string) => void }) {
  const [reason, setReason] = useState("");
  const close = (o: boolean) => { if (!o) setReason(""); onOpenChange(o); };
  const ok = reason.trim().length >= min;
  return (
    <ModalShell open={open} onOpenChange={close}>
      <ModalHeader title={title} />
      <div className="flex flex-col gap-4 px-4 py-6 text-sm text-content-default sm:px-6">
        {description && <p>{description}</p>}
        <Field label={label}><Textarea value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} rows={3} placeholder={placeholder} /></Field>
      </div>
      <ModalFooter>
        <Button variant="secondary" className="h-8 w-fit px-3" text="Cancel" onClick={() => close(false)} />
        <Button variant={danger ? "danger" : "primary"} className="h-8 w-fit px-3" text={confirmText} disabled={!ok} disabledTooltip={ok ? undefined : min > 3 ? `At least ${min} characters` : "A reason is required"} onClick={() => { onConfirm(reason.trim()); close(false); }} />
      </ModalFooter>
    </ModalShell>
  );
}

export const Loading = ({ className }: { className?: string }) => <Skeleton className={cn("h-64 w-full rounded-xl", className)} />;
export const Failed = ({ error }: { error: Error }) => <Empty>{error.message || "Could not load. Try again."}</Empty>;
/** Days from today until an ISO date (negative when past). */
export const daysUntil = (iso: string) => (Date.parse(iso) - Date.now()) / 864e5;
