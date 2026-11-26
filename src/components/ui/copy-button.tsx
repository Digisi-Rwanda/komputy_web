"use client";
import { cn } from "@/lib/utils";
import { VariantProps, cva } from "class-variance-authority";
import { LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { Copy } from "@/components/icons/copy";
import { Tick } from "@/components/icons/tick";

const copyButtonVariants = cva(
  "relative group rounded-full p-1.5 text-content-subtle hover:text-content-emphasis transition-all duration-75 outline-none focus-visible:ring-2 focus-visible:ring-border-emphasis",
  {
    variants: {
      variant: {
        default: "bg-transparent hover:bg-bg-subtle active:bg-bg-emphasis",
        neutral: "bg-transparent hover:bg-bg-subtle active:bg-bg-emphasis",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export { copyButtonVariants };

export function CopyButton({
  variant = "default",
  value,
  className,
  icon,
  successMessage,
}: {
  value: string;
  className?: string;
  icon?: LucideIcon;
  successMessage?: string;
} & VariantProps<typeof copyButtonVariants>) {
  const [copied, copyToClipboard] = useCopyToClipboard();
  const Comp = icon || Copy;
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        toast.promise(copyToClipboard(value), {
          success: successMessage || "Copied to clipboard!",
        });
      }}
      className={cn(copyButtonVariants({ variant }), className)}
      type="button"
      aria-label={copied ? "Copied" : "Copy"}
    >
      {copied ? (
        <Tick className="h-3.5 w-3.5" />
      ) : (
        <Comp className="h-3.5 w-3.5" />
      )}
    </button>
  );
}
