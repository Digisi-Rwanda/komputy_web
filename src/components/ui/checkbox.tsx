"use client";

import * as CheckboxPrimitive from "@radix-ui/react-checkbox";

import { cn } from "@/lib/utils";
import { forwardRef } from "react";
import { Check2 } from "@/components/icons/nucleo/check2";
import { Minus } from "@/components/icons/nucleo/minus";

const Checkbox = forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(({ className, ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    className={cn(
      "peer h-5 w-5 shrink-0 rounded-md border border-border-default bg-bg-default outline-none transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-default data-[state=checked]:border-bg-inverted data-[state=indeterminate]:border-bg-inverted disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-bg-inverted data-[state=indeterminate]:bg-bg-inverted",
      className,
    )}
    {...props}
  >
    <CheckboxPrimitive.Indicator className="group/indicator flex items-center justify-center text-white">
      <Check2 className="size-3 group-data-[state=indeterminate]/indicator:hidden" />
      <Minus className="size-3 group-data-[state=checked]/indicator:hidden" />
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
));
Checkbox.displayName = CheckboxPrimitive.Root.displayName;

export { Checkbox };
