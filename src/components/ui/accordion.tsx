"use client";

import { cn } from "@/lib/utils";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";
import * as React from "react";
import { Plus } from "@/components/icons/nucleo/plus";

const Accordion = AccordionPrimitive.Root;

const AccordionItem = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>
>(({ className, ...props }, ref) => (
  <AccordionPrimitive.Item
    ref={ref}
    className={cn(
      "bg-bg-muted data-[state=open]:bg-bg-default data-[state=open]:ring-1 data-[state=open]:ring-navy-900/5 data-[state=open]:shadow-card mb-2 rounded-2xl px-4 py-3 transition-colors motion-reduce:transition-none last:mb-0",
      className,
    )}
    {...props}
  />
));
AccordionItem.displayName = "AccordionItem";

const AccordionTrigger = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger> & {
    variant?: "chevron" | "plus";
  }
>(({ className, children, variant = "chevron", ...props }, ref) => {
  const Icon = variant === "chevron" ? ChevronDown : Plus;
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        ref={ref}
        className={cn(
          "text-content-emphasis flex flex-1 items-center justify-between rounded-md text-left font-medium outline-none transition-all motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-brand-500 sm:text-base",
          {
            "[&[data-state=open]>svg]:rotate-180": variant === "chevron",
            "[&[data-state=open]>svg]:rotate-45": variant === "plus",
          },
          className,
        )}
        {...props}
      >
        {children}
        <Icon className="h-5 w-5 flex-none transition-transform duration-300 motion-reduce:transition-none" />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
});
AccordionTrigger.displayName = AccordionPrimitive.Trigger.displayName;

const AccordionContent = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <AccordionPrimitive.Content
    ref={ref}
    className={cn(
      "data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down overflow-hidden text-sm text-content-subtle transition-all sm:text-base",
      className,
    )}
    {...props}
  >
    {children}
  </AccordionPrimitive.Content>
));
AccordionContent.displayName = AccordionPrimitive.Content.displayName;

export { Accordion, AccordionContent, AccordionItem, AccordionTrigger };
