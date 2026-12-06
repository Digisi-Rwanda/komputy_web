import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

const TONE = { blue: "border-line-blue bg-wash text-blue", coral: "border-coral/40 bg-coral-wash text-coral-ink", ochre: "border-ochre/50 bg-ochre-wash text-ochre-ink" };

export function IconBox({ icon: Icon, size = "md", tone = "blue", className }: { icon: LucideIcon; size?: "md" | "lg"; tone?: keyof typeof TONE; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center border", TONE[tone],
        size === "md" ? "size-12" : "size-14",
        className,
      )}
    >
      <Icon className={size === "md" ? "size-5" : "size-6"} strokeWidth={1.5} aria-hidden />
    </span>
  );
}
