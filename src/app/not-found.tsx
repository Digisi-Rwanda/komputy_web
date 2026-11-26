"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { KomputyLogo } from "@/components/komputy/shared/komputy-logo";

export default function NotFound() {
  return (
    <main id="main" className="bg-bg-muted flex min-h-dvh flex-col items-center justify-center gap-8 px-4">
      <KomputyLogo />
      <div className="border-border-subtle bg-bg-default flex w-full max-w-md flex-col items-center gap-3 rounded-xl border p-8 text-center shadow-sm">
        <p className="text-brand-600 font-mono text-sm font-medium">404</p>
        <h1 className="text-content-emphasis text-lg font-semibold">We couldn&apos;t find that page</h1>
        <p className="text-content-subtle text-sm">The link may be old, or the page moved. Check the address or head back home.</p>
        <Link href="/hub" className={cn(buttonVariants({ variant: "brand" }), "inline-flex h-9 w-fit items-center rounded-lg border px-3 text-sm font-medium")}>Back to Product Hub</Link>
      </div>
    </main>
  );
}
