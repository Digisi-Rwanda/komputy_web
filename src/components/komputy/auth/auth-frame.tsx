import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Grid } from "@/components/effects/grid";
import { KomputyLogo } from "@/components/komputy/shared/komputy-logo";

/** Auth page frame (no app shell): fading grid, soft violet glow, logo, centred content, legal and status footer. */
export function AuthFrame({ children }: { children: ReactNode }) {
  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-bg-muted">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(70%_60%_at_50%_30%,black,transparent)]">
        <Grid cellSize={60} className="text-content-emphasis/[0.06]" />
      </div>
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-[18%] -z-10 h-[420px] w-[680px] -translate-x-1/2 rounded-full bg-brand-500/15 blur-[100px]" />
      <header className="flex items-center justify-between px-6 py-5">
        <Link href="/" aria-label="Komputy home" className="rounded-md"><KomputyLogo /></Link>
        <Link href="/" className="inline-flex items-center gap-1 text-sm text-content-subtle hover:text-content-emphasis">Back to site<ArrowRight aria-hidden className="size-4" /></Link>
      </header>
      <main id="main" className="flex flex-1 items-center justify-center px-4 py-10">{children}</main>
      <footer className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 pb-6 text-xs text-content-subtle">
        <span>&copy; 2026 Komputy</span>
        <span aria-hidden>&middot;</span><span>Powered by FSC (Rwanda) Limited</span>
        <span aria-hidden>&middot;</span><Link href="/legal/terms" className="hover:text-content-emphasis">Terms</Link>
        <span aria-hidden>&middot;</span><Link href="/legal/privacy" className="hover:text-content-emphasis">Privacy</Link>
        <span aria-hidden>&middot;</span>
        <Link href="/updates" className="inline-flex items-center gap-1.5 hover:text-content-emphasis">
          Status<span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-green-400 opacity-60 motion-reduce:hidden" /><span className="relative inline-flex size-2 rounded-full bg-green-500" /></span>All systems normal
        </Link>
      </footer>
    </div>
  );
}
