"use client";

import { cn } from "@/lib/utils";
import { cva, VariantProps } from "class-variance-authority";
import { LayoutGroup, motion } from "motion/react";
import { Dispatch, ReactNode, SetStateAction, useId } from "react";
import { ArrowUpRight } from "@/components/icons/nucleo/arrow-up-right";

const tabSelectButtonVariants = cva(
  "rounded-md p-4 outline-none transition-colors duration-75 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-emphasis",
  {
  variants: {
    variant: {
      default:
        "text-content-subtle data-[selected=true]:text-content-emphasis data-[selected=false]:hover:text-content-default",
      accent:
        "text-content-subtle transition-[color,font-weight] data-[selected=true]:text-content-info data-[selected=false]:hover:text-content-default data-[selected=true]:font-medium",
    },
  },
  defaultVariants: {
    variant: "default",
  },
  },
);

const tabSelectIndicatorVariants = cva("absolute bottom-0 w-full px-1.5", {
  variants: {
    variant: {
      default: "text-bg-inverted",
      accent: "text-content-info",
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
    <div role="tablist" className={cn("flex text-sm", className)}>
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
                  <div className="h-0.5 rounded-t-full bg-current" />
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
