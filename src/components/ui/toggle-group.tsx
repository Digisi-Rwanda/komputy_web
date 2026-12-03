"use client";

import { cn } from "@/lib/utils";
import { LayoutGroup, motion } from "motion/react";
import { useId } from "react";

interface ToggleOption {
  value: string;
  label: string | React.ReactNode;
  badge?: React.ReactNode;
  href?: string;
}

export function ToggleGroup({
  options,
  selected,
  selectAction,
  layout = true,
  className,
  optionClassName,
  indicatorClassName,
  style,
}: {
  options: ToggleOption[];
  selected: string | null;
  selectAction?: (option: string) => void;
  layout?: boolean;
  className?: string;
  optionClassName?: string;
  indicatorClassName?: string;
  style?: React.CSSProperties;
}) {
  const layoutGroupId = useId();

  return (
    <LayoutGroup id={layoutGroupId}>
      <motion.div
        layout={layout}
        className={cn(
          "bg-bg-subtle relative z-0 inline-flex items-center gap-1 rounded-full p-1",
          className,
        )}
        style={style}
      >
        {options.map((option) => {
          const isSelected = option.value === selected;
          const As = option.href ? "a" : "button";
          return (
            <As
              key={option.value}
              {...(option.href ? { href: option.href } : { type: "button" })}
              data-selected={isSelected}
              aria-pressed={option.href ? undefined : isSelected}
              className={cn(
                "text-content-emphasis relative z-10 flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium capitalize outline-none focus-visible:ring-2 focus-visible:ring-brand-500",
                !isSelected &&
                  "text-content-subtle hover:text-content-emphasis z-[11] transition-colors motion-reduce:transition-none",
                optionClassName,
              )}
              onClick={() => selectAction?.(option.value)}
            >
              {typeof option.label === "string" ? (
                <p>{option.label}</p>
              ) : (
                option.label
              )}
              {option.badge}
              {isSelected && (
                <motion.div
                  layoutId={layoutGroupId}
                  className={cn(
                    "bg-bg-default absolute left-0 top-0 -z-[1] h-full w-full rounded-full shadow-card",
                    indicatorClassName,
                  )}
                  transition={{ duration: 0.25 }}
                />
              )}
            </As>
          );
        })}
      </motion.div>
    </LayoutGroup>
  );
}
