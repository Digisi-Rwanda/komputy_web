import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

const alertVariants = cva(
  "relative w-full rounded-2xl border-0 px-4 py-4 ring-1 ring-inset [&>svg+div]:translate-y-[-3px] [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4 [&>svg]:text-content-emphasis [&>svg~*]:pl-7",
  {
    variants: {
      variant: {
        default: "ring-navy-900/[0.07] bg-bg-default text-content-default [&_h5]:text-content-emphasis",
        destructive:
          "ring-red-200 bg-bg-error text-content-error [&>svg]:text-content-error",
        success:
          "ring-brand-200 bg-bg-success text-content-success [&>svg]:text-content-success",
        warning:
          "ring-amber-200 bg-bg-warning text-content-warning [&>svg]:text-content-warning",
        info: "ring-blue-200 bg-bg-info text-content-info [&>svg]:text-content-info",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

const Alert = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof alertVariants>
>(({ className, variant, ...props }, ref) => (
  <div
    ref={ref}
    role="alert"
    className={cn(alertVariants({ variant }), className)}
    {...props}
  />
));

Alert.displayName = "Alert";

const AlertTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h5
    ref={ref}
    className={cn(
      "text-md mb-2 font-medium leading-none tracking-tight",
      className,
    )}
    {...props}
  />
));

AlertTitle.displayName = "AlertTitle";

const AlertDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("text-sm [&_p]:leading-relaxed", className)}
    {...props}
  />
));

AlertDescription.displayName = "AlertDescription";

export { alertVariants, Alert, AlertDescription, AlertTitle };
