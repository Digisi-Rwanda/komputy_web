"use client";

import { RotateCw } from "lucide-react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { KomputyLogo } from "@/components/komputy/shared/komputy-logo";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="bg-bg-muted flex min-h-dvh flex-col items-center justify-center gap-8 px-4">
      <KomputyLogo />
      <div className="border-border-subtle bg-bg-default flex w-full max-w-md flex-col items-center gap-4 rounded-xl border p-8 text-center shadow-sm">
        <h1 className="text-content-emphasis text-lg font-semibold">Something went wrong</h1>
        <p className="text-content-subtle text-sm">This page failed to load. Try again, and if it keeps happening send us the reference below.</p>
        <code className="bg-bg-muted text-content-default rounded-md px-2 py-1 font-mono text-xs">Ref {error.digest ?? "client"}</code>
        <div className="flex gap-2">
          <Button variant="brand" className="h-9 w-fit" icon={<RotateCw className="size-4" />} text="Try again" onClick={reset} />
          <Link href="/hub" className={cn(buttonVariants({ variant: "secondary" }), "inline-flex h-9 w-fit items-center rounded-lg border px-3 text-sm font-medium")}>Back to home</Link>
        </div>
      </div>
    </main>
  );
}
