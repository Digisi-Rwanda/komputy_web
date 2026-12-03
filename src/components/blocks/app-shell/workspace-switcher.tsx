"use client";

import { cn } from "@/lib/utils";
import * as Popover from "@radix-ui/react-popover";
import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { forwardRef, useState } from "react";
import { focusRing, useControllable } from "./shared";

export type Workspace = {
  id: string;
  name: string;
  /** Secondary line, e.g. the plan name. */
  description?: string;
  logoUrl?: string;
};

export interface WorkspaceSwitcherProps {
  workspaces: Workspace[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** Shows a "Create workspace" row when given. */
  onCreate?: () => void;
  /** Icon-only trigger, for a collapsed sidebar. */
  compact?: boolean;
  className?: string;
}

export function WorkspaceLogo({
  workspace,
  className,
}: {
  workspace: Workspace;
  className?: string;
}) {
  return workspace.logoUrl ? (
    <img
      src={workspace.logoUrl}
      alt=""
      className={cn("size-8 shrink-0 rounded-full object-cover", className)}
    />
  ) : (
    <span
      aria-hidden
      className={cn(
        "bg-brand-500 text-navy-950 flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold uppercase",
        className,
      )}
    >
      {workspace.name.slice(0, 1)}
    </span>
  );
}

export const WorkspaceSwitcher = forwardRef<
  HTMLButtonElement,
  WorkspaceSwitcherProps
>(
  (
    { workspaces, value, defaultValue, onValueChange, onCreate, compact, className },
    ref,
  ) => {
    const [selected, setSelected] = useControllable(
      value,
      defaultValue ?? workspaces[0]?.id ?? "",
      onValueChange,
    );
    const [open, setOpen] = useState(false);
    const current = workspaces.find((w) => w.id === selected) ?? workspaces[0];
    if (!current) return null;

    return (
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger
          ref={ref}
          aria-label={compact ? `Workspace: ${current.name}` : undefined}
          className={cn(
            "hover:bg-bg-subtle data-[state=open]:bg-bg-subtle flex h-12 w-full min-w-0 items-center gap-2.5 rounded-xl bg-bg-default/60 px-2 ring-1 ring-inset ring-white/[0.06] text-left transition-colors",
            compact && "w-auto justify-center",
            focusRing,
            className,
          )}
        >
          <WorkspaceLogo workspace={current} />
          {!compact && (
            <>
              <span className="min-w-0 flex-1">
                <span className="text-content-emphasis block truncate text-sm font-semibold leading-5">
                  {current.name}
                </span>
                {current.description && (
                  <span className="text-content-subtle block truncate text-xs">
                    {current.description}
                  </span>
                )}
              </span>
              <ChevronsUpDown className="text-content-subtle size-4 shrink-0" />
            </>
          )}
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            align="start"
            sideOffset={6}
            className="bg-bg-default data-[state=open]:animate-slide-down-fade z-50 w-64 rounded-2xl p-1.5 shadow-pop ring-1 ring-navy-900/[0.06] outline-none motion-reduce:animate-none"
          >
            <p className="text-content-muted px-2 pb-1.5 pt-1.5 text-[11px] font-semibold uppercase tracking-[0.12em]">
              Workspaces
            </p>
            <div role="listbox" aria-label="Workspaces" className="flex flex-col gap-0.5">
              {workspaces.map((w) => {
                const active = w.id === current.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      setSelected(w.id);
                      setOpen(false);
                    }}
                    className={cn(
                      "hover:bg-bg-subtle flex w-full items-center gap-2.5 rounded-xl p-1.5 text-left transition-colors",
                      active && "bg-bg-subtle",
                      focusRing,
                    )}
                  >
                    <WorkspaceLogo workspace={w} className="size-6 rounded-full" />
                    <span className="text-content-emphasis min-w-0 flex-1 truncate text-sm">
                      {w.name}
                    </span>
                    {active && <Check className="text-content-emphasis size-4" />}
                  </button>
                );
              })}
            </div>
            {onCreate && (
              <>
                <div className="bg-border-subtle -mx-1.5 my-1.5 h-px" />
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onCreate();
                  }}
                  className={cn(
                    "text-content-default hover:bg-bg-muted flex w-full items-center gap-2.5 rounded-lg p-1.5 text-sm",
                    focusRing,
                  )}
                >
                  <span className="border-border-default flex size-6 items-center justify-center rounded-full border border-dashed">
                    <Plus className="size-3.5" />
                  </span>
                  Create workspace
                </button>
              </>
            )}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    );
  },
);
WorkspaceSwitcher.displayName = "WorkspaceSwitcher";
