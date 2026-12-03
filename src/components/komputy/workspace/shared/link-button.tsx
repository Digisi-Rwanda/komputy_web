"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Variant = "primary" | "brand" | "secondary" | "outline" | "danger";

/** ui/button has no asChild: a Next link styled as a dub button. */
export function LinkButton({ href, text, icon, variant = "primary", className }: { href: string; text: ReactNode; icon?: ReactNode; variant?: Variant; className?: string }) {
  return (
    <Link href={href} className={cn("flex h-8 w-fit items-center justify-center gap-2 whitespace-nowrap rounded-full border px-3 text-sm [&_svg]:size-4", buttonVariants({ variant }), className)}>
      {icon}
      {text}
    </Link>
  );
}
