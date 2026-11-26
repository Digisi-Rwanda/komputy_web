"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Variant = "primary" | "brand" | "secondary" | "outline";

/** A Next link styled as a ui/button (avoids nesting a button inside an anchor). */
export function LinkButton({ variant = "secondary", size = "md", className, ...props }: ComponentProps<typeof Link> & { variant?: Variant; size?: "sm" | "md" | "lg" }) {
  return (
    <Link
      className={cn(
        "flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border px-3 text-sm font-medium",
        size === "sm" ? "h-8" : size === "lg" ? "h-11 px-4 text-base" : "h-10",
        buttonVariants({ variant }),
        className,
      )}
      {...props}
    />
  );
}
