"use client";

import { cn } from "@/lib/utils";
import { ReactNode, useState } from "react";
import { AnimatedSizeContainer } from "@/components/ui/animated-size-container";
import { CircleCheck } from "@/components/icons/nucleo/circle-check";

export interface CardSelectorOption {
  key: string;
  label: string;
  description: string;
  icon?: ReactNode;
}

export interface CardSelectorProps {
  options: CardSelectorOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  className?: string;
  gridCols?: "1" | "2" | "3";
  name?: string;
  disabled?: boolean;
  animated?: boolean;
}

export function CardSelector({
  options,
  value: valueProp,
  defaultValue,
  onChange,
  className,
  gridCols = "2",
  name,
  disabled = false,
  animated = true,
}: CardSelectorProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const value = valueProp ?? uncontrolled;
  const gridClass = {
    "1": "grid-cols-1",
    "2": "grid-cols-1 lg:grid-cols-2",
    "3": "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
  }[gridCols];

  const content = (
    <div role="radiogroup" className={cn("grid gap-3", gridClass)}>
      {options.map(({ key, label, description, icon }) => {
        const isSelected = value === key;

        return (
          <label
            key={key}
            className={cn(
              "relative flex w-full cursor-pointer items-start rounded-[20px] bg-bg-default text-content-default shadow-card ring-1 ring-navy-900/5 hover:bg-bg-muted has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-border-emphasis",
              "transition-all duration-150 motion-reduce:transition-none",
              isSelected &&
                "bg-bg-default text-content-emphasis ring-2 ring-navy-900",
              disabled && "cursor-not-allowed opacity-50",
              className,
            )}
          >
            <input
              type="radio"
              name={name}
              value={key}
              className="sr-only"
              checked={isSelected}
              disabled={disabled}
              onChange={(e) => {
                if (e.target.checked) {
                  setUncontrolled(key);
                  onChange?.(key);
                }
              }}
            />

            {icon && (
              <div className="flex-shrink-0 pl-3 pt-3.5 text-content-default">
                {icon}
              </div>
            )}

            <div className="flex grow flex-col p-3 pr-0">
              <span className="pr-1 text-sm font-semibold text-content-emphasis">
                {label}
              </span>
              <span className="text-xs text-content-default">{description}</span>
            </div>

            <CircleCheck
              variant="fill"
              className={cn(
                "mr-2 mt-2 flex size-4 shrink-0 text-content-emphasis scale-75 items-center justify-center rounded-full opacity-0 transition-[transform,opacity] duration-150",
                isSelected && "scale-100 opacity-100",
              )}
            />
          </label>
        );
      })}
    </div>
  );

  if (!animated) {
    return content;
  }

  return (
    <div className="-m-1">
      <AnimatedSizeContainer
        height
        transition={{ ease: "easeInOut", duration: 0.2 }}
      >
        <div className="p-1">{content}</div>
      </AnimatedSizeContainer>
    </div>
  );
}
