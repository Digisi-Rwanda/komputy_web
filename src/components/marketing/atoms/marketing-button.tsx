import { cn } from "@/lib/utils";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type AnchorHTMLAttributes } from "react";

export const marketingButtonVariants = cva(
  "mx-auto max-w-fit whitespace-nowrap rounded-lg border px-5 py-2 text-sm font-medium shadow-sm transition-all hover:ring-4 hover:ring-neutral-200 disabled:cursor-not-allowed disabled:border-neutral-200 disabled:bg-neutral-100 disabled:text-neutral-500 disabled:hover:ring-0",
  {
    variants: {
      variant: {
        primary: "border-black bg-black text-white hover:bg-neutral-800",
        secondary: "border-neutral-200 bg-pure-white text-neutral-800 hover:border-neutral-400",
      },
      size: {
        md: "",
        sm: "px-3 py-1.5",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface MarketingButtonProps
  extends AnchorHTMLAttributes<HTMLAnchorElement>,
    VariantProps<typeof marketingButtonVariants> {
  /** Render the child (e.g. Next's <Link>) instead of an <a>. */
  asChild?: boolean;
}

/** Link-styled call-to-action used across marketing sections. */
export const MarketingButton = forwardRef<HTMLAnchorElement, MarketingButtonProps>(
  ({ className, variant, size, asChild, ...props }, ref) => {
    const Comp = asChild ? Slot : "a";
    return <Comp ref={ref} className={cn(marketingButtonVariants({ variant, size }), className)} {...props} />;
  },
);
MarketingButton.displayName = "MarketingButton";
