import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";

const badgeVariants = cva(
  "max-w-fit rounded-full border px-2 py-px text-xs font-medium whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "border-border-emphasis text-content-subtle",
        violet: "border-violet-600 bg-violet-600 text-white",
        blue: "border-blue-500 bg-blue-500 text-pure-white",
        green: "border-green-200 bg-green-100 text-green-900 dark:border-green-900 dark:bg-green-950 dark:text-green-300",
        red: "border-red-100 bg-red-100 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-300",
        sky: "border-sky-900 bg-sky-900 text-pure-white",
        black: "border-bg-inverted bg-bg-inverted text-content-inverted",
        gray: "border-border-subtle bg-bg-subtle text-content-default",
        neutral: "border-border-emphasis text-content-subtle",
        amber: "border-amber-200 bg-amber-100 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300",
        rainbow:
          "bg-gradient-to-r from-violet-600 to-pink-600 text-white border-transparent",
        blueGradient:
          "bg-gradient-to-r from-blue-100 via-blue-100/50 to-blue-100 border border-blue-200 text-blue-900 dark:from-blue-950 dark:via-blue-950/50 dark:to-blue-950 dark:border-blue-900 dark:text-blue-300",
        amberGradient:
          "bg-gradient-to-r from-amber-100 via-amber-100/50 to-amber-100 border border-amber-200 text-amber-800 dark:from-amber-950 dark:via-amber-950/50 dark:to-amber-950 dark:border-amber-900 dark:text-amber-300",
        violetGradient:
          "bg-gradient-to-r from-violet-100 via-violet-100/50 to-violet-100 border border-violet-200 text-violet-900 dark:from-violet-950 dark:via-violet-950/50 dark:to-violet-950 dark:border-violet-900 dark:text-violet-300",
        neutralGradient:
          "bg-gradient-to-r from-bg-subtle via-bg-subtle/50 to-bg-subtle border border-border-subtle text-content-default",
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
