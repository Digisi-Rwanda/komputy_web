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
      <h2 className="font-display text-3xl font-medium text-neutral-900 sm:text-4xl">{title}</h2>
      {description && <p className="mt-2 text-pretty text-lg text-neutral-500">{description}</p>}
    </div>
  );
}
