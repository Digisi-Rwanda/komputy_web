import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function SectionHeading({
  title,
  description,
  align = "left",
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={cn(align === "center" && "text-center", className)}>
      <h2 className="font-display text-balance text-3xl font-medium tracking-[-0.01em] text-navy-900 sm:text-4xl">{title}</h2>
      {description && <p className="mt-3 text-pretty text-lg text-navy-600">{description}</p>}
    </div>
  );
}
