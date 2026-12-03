"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Banner } from "@/components/blocks/dashboard/banner";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AccessDenied } from "@/components/komputy/shared/access-denied";
import { KomputyLogo } from "@/components/komputy/shared/komputy-logo";
import { KomputyShell } from "@/components/komputy/shell/komputy-shell";
import { platformSections } from "@/components/komputy/shell/nav";
import { PLATFORM_NAV } from "@/lib/nav";
import { useSession } from "@/lib/auth/session";

/** Platform staff console frame. Non-staff roles get an access denied state with a demo switch. */
export function PlatformShell({ children }: { children: ReactNode }) {
  const s = useSession();
  return (
    <KomputyShell
      notifications={false}
      sections={platformSections(PLATFORM_NAV)}
      brand={<Link href="/platform" aria-label="Platform console" className="rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-brand-400"><KomputyLogo showWordmark={false} tone="light" /></Link>}
      header={
        <Link href="/platform" className="flex h-11 items-center gap-2 px-2 outline-none focus-visible:ring-2 focus-visible:ring-brand-400 rounded-xl">
          <KomputyLogo tone="light" />
          <span className="bg-brand-500/15 text-brand-300 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ring-brand-400/30">Platform</span>
        </Link>
      }
      banners={
        <div className="mx-auto w-full max-w-screen-xl px-4 pt-4 sm:px-6 lg:px-8">
          <Banner variant="info" title="Platform staff see counts and metadata only." description="Client results require an approved support session." />
        </div>
      }
    >
      {s.role === "staff" ? children : (
        <AccessDenied
          title="Platform console is for Komputy staff"
          description="Your current role can't open the staff console."
          action={<div className="flex gap-2"><Link href="/hub" className={cn(buttonVariants({ variant: "primary" }), "inline-flex h-9 w-fit items-center rounded-lg border px-3 text-sm font-medium")}>Back to Product Hub</Link></div>}
        />
      )}
    </KomputyShell>
  );
}
