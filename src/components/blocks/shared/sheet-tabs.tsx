"use client";

import { cn } from "@/lib/utils";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { useId, useRef, useState, type ComponentType, type ReactNode, type SVGProps } from "react";

export type SheetTab = {
  id: string;
  label: string;
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  badge?: ReactNode;
};

export interface SheetTabsProps {
  tabs: SheetTab[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** Right-aligned slot, e.g. an action button. */
  right?: ReactNode;
  className?: string;
}

/** Pill-style tabs with a sliding indicator, sized for sheet/panel headers. */
export function SheetTabs({ tabs, value: valueProp, defaultValue, onValueChange, right, className }: SheetTabsProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const listRef = useRef<HTMLDivElement>(null);
  const [inner, setInner] = useState(defaultValue ?? tabs[0]?.id);
  const value = valueProp ?? inner;
  const select = (v: string) => {
    if (valueProp === undefined) setInner(v);
    onValueChange?.(v);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const i = tabs.findIndex((t) => t.id === value);
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (i + step + tabs.length) % tabs.length;
    select(tabs[next].id);
    listRef.current?.querySelectorAll<HTMLButtonElement>("[role=tab]")[next]?.focus();
  };

  return (
    <div className={cn("scrollbar-hide flex items-center justify-between gap-2 overflow-x-auto p-2", className)}>
      <LayoutGroup id={id}>
        <div ref={listRef} role="tablist" onKeyDown={onKeyDown} className="relative z-0 inline-flex items-center gap-1">
          {tabs.map(({ id: tabId, label, icon: Icon, badge }) => {
            const selected = tabId === value;
            return (
              <button
                key={tabId}
                type="button"
                role="tab"
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => select(tabId)}
                className={cn(
                  "relative flex h-8 items-center gap-2 whitespace-nowrap rounded-full px-3 text-sm font-medium outline-none transition-colors duration-150",
                  "focus-visible:ring-2 focus-visible:ring-border-emphasis",
                  selected ? "text-content-emphasis" : "text-content-subtle hover:text-content-emphasis",
                )}
              >
                {selected && (
                  <motion.span
                    layoutId={`${id}-indicator`}
                    className="absolute inset-0 -z-10 rounded-full bg-bg-default shadow-card ring-1 ring-navy-900/5"
                    transition={{ duration: reduce ? 0 : 0.2, ease: "easeOut" }}
                  />
                )}
                {Icon && <Icon className="size-4" aria-hidden />}
                {label}
                {badge != null && (
                  <span className="rounded-full bg-bg-inverted px-1.5 text-xs font-semibold leading-5 text-content-inverted">
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </LayoutGroup>
      {right}
    </div>
  );
}

export function formatTabBadgeCount(count?: number) {
  if (!count) return undefined;
  return count > 99 ? "99+" : count;
}
