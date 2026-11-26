"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "outline" | "brand";

/** next/link styled as a ui/button (ui/button has no asChild). */
export function LinkButton({ href, variant = "secondary", size = "sm", icon, right, children, className }: { href: string; variant?: Variant; size?: "sm" | "md"; icon?: ReactNode; right?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <Link href={href} className={cn("inline-flex w-fit items-center justify-center gap-2 whitespace-nowrap rounded-lg border text-sm [&_svg]:size-4", buttonVariants({ variant, size }), className)}>
      {icon}{children}{right}
    </Link>
  );
}
