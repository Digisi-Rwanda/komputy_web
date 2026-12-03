"use client";

import { cn } from "@/lib/utils";
import { cva, VariantProps } from "class-variance-authority";
import { LayoutGroup, motion } from "motion/react";
import { Dispatch, ReactNode, SetStateAction, useId } from "react";
import { ArrowUpRight } from "@/components/icons/nucleo/arrow-up-right";

const tabSelectButtonVariants = cva(
  "relative z-10 rounded-full px-3.5 py-1.5 font-medium outline-none transition-colors duration-75 motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500",
  {
  variants: {
    variant: {
      default:
        "text-content-subtle data-[selected=true]:text-content-emphasis data-[selected=false]:hover:text-content-default",
      accent:
        "text-content-subtle transition-[color,font-weight] data-[selected=true]:text-brand-700 data-[selected=false]:hover:text-content-default data-[selected=true]:font-medium",
    },
  },
  defaultVariants: {
    variant: "default",
  },
  },
);

const tabSelectIndicatorVariants = cva("absolute inset-0", {
  variants: {
    variant: {
      default: "text-bg-inverted",
      accent: "text-brand-700",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

export function TabSelect<T extends string>({
  variant,
  options,
  selected,
  onSelect,
  className,
}: VariantProps<typeof tabSelectButtonVariants> & {
  options: { id: T; label: ReactNode; href?: string; target?: string }[];
  selected: string | null;
  onSelect?: Dispatch<SetStateAction<T>> | ((id: T) => void);
  className?: string;
}) {
  const layoutGroupId = useId();

  return (
    <div role="tablist" className={cn("bg-bg-subtle inline-flex gap-1 rounded-full p-1 text-sm", className)}>
      <LayoutGroup id={layoutGroupId}>
        {options.map(({ id, label, href, target }) => {
          const isSelected = id === selected;
          const As = href ? "a" : "div";
          return (
            <As
              key={id}
              className="relative"
              {...(href ? { href, target } : {})}
            >
              <button
                type="button"
                role="tab"
                {...(onSelect && !href && { onClick: () => onSelect(id) })}
                className={cn(
                  tabSelectButtonVariants({ variant }),
                  target === "_blank" && "group flex items-center gap-1.5",
                )}
                data-selected={isSelected}
                aria-selected={isSelected}
              >
                {label}
                {target === "_blank" && <ArrowUpRight className="size-2.5" />}
              </button>
              {isSelected && (
                <motion.div
                  layoutId="indicator"
                  transition={{
                    duration: 0.1,
                  }}
                  className={tabSelectIndicatorVariants({ variant })}
                >
                  <div className="bg-bg-default size-full rounded-full shadow-card" />
                </motion.div>
              )}
            </As>
          );
        })}
      </LayoutGroup>
    </div>
  );
}

export { tabSelectButtonVariants, tabSelectIndicatorVariants };
