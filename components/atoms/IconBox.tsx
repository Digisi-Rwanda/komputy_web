import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

export function IconBox({ icon: Icon, size = "md", className }: { icon: LucideIcon; size?: "md" | "lg"; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center border border-line-blue bg-wash text-blue",
        size === "md" ? "size-12" : "size-14",
        className,
      )}
    >
      <Icon className={size === "md" ? "size-5" : "size-6"} strokeWidth={1.5} aria-hidden />
    </span>
  );
}
