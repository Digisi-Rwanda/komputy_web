import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";

const badgeVariants = cva(
  "max-w-fit rounded-full border-0 px-2 py-px text-[11px] font-semibold leading-[18px] whitespace-nowrap ring-1 ring-inset",
  {
    variants: {
      variant: {
        default: "bg-bg-subtle text-content-subtle ring-border-default",
        violet: "bg-navy-50 text-navy-800 ring-navy-200",
        blue: "bg-bg-info text-content-info ring-content-info/20",
        green: "bg-brand-50 text-brand-800 ring-brand-200 dark:bg-brand-950 dark:text-brand-300 dark:ring-brand-800",
        red: "bg-bg-error text-content-error ring-content-error/20",
        sky: "bg-navy-900 text-pure-white ring-navy-900",
        black: "bg-bg-inverted text-content-inverted ring-transparent",
        gray: "bg-bg-subtle text-content-default ring-border-subtle",
        neutral: "bg-bg-muted text-content-subtle ring-border-default",
        amber: "bg-bg-warning text-content-warning ring-content-warning/25",
        rainbow:
          "bg-gradient-to-r from-brand-600 to-navy-800 text-white ring-transparent",
        blueGradient:
          "bg-gradient-to-r from-blue-50 via-blue-50/50 to-blue-50 ring-blue-200 text-blue-900 dark:from-blue-950 dark:via-blue-950/50 dark:to-blue-950 dark:ring-blue-900 dark:text-blue-300",
        amberGradient:
          "bg-gradient-to-r from-amber-100 via-amber-100/50 to-amber-100 ring-amber-200 text-amber-800 dark:from-amber-950 dark:via-amber-950/50 dark:to-amber-950 dark:ring-amber-900 dark:text-amber-300",
        violetGradient:
          "bg-gradient-to-r from-brand-50 via-brand-50/50 to-brand-50 ring-brand-200 text-brand-800 dark:from-brand-950 dark:via-brand-950/50 dark:to-brand-950 dark:ring-brand-800 dark:text-brand-300",
        neutralGradient:
          "bg-gradient-to-r from-bg-subtle via-bg-subtle/50 to-bg-subtle ring-border-subtle text-content-default",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
