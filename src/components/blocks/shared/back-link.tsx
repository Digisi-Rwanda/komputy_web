import { cn } from "@/lib/utils";
import { ChevronLeft } from "@/components/icons/nucleo/chevron-left";
import { Slot, Slottable } from "@radix-ui/react-slot";
import { forwardRef, type AnchorHTMLAttributes } from "react";

export interface BackLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Render your router's link instead of `<a>`. */
  asChild?: boolean;
}

export const BackLink = forwardRef<HTMLAnchorElement, BackLinkProps>(
  ({ asChild, className, children, ...props }, ref) => {
    const Comp = asChild ? Slot : "a";
    return (
      <Comp
        ref={ref}
        className={cn(
          "group inline-flex items-center gap-1 rounded-md text-sm text-content-subtle outline-none transition-colors duration-150 hover:text-content-emphasis focus-visible:ring-2 focus-visible:ring-border-emphasis",
          className,
        )}
        {...props}
      >
        <ChevronLeft aria-hidden className="size-3.5 transition-transform duration-150 group-hover:-translate-x-0.5" />
        <Slottable>{children}</Slottable>
      </Comp>
    );
  },
);
BackLink.displayName = "BackLink";
