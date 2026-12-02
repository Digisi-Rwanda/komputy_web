import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { AuthPanel } from "./auth-panel";

/**
 * Auth page frame (no app shell): a white rounded shell on the mint ground, the navy story panel on the left and the
 * form on the right. Phones: the panel shrinks to a short header above the form. `komputy-auth` restyles the shared
 * form controls (taller filled inputs, pill buttons) for these pages only, see globals.css.
 */
export function AuthFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-mint-400 p-2 sm:p-4 lg:p-6">
      <div className="mx-auto grid w-full max-w-[1440px] flex-1 gap-2 rounded-[34px] bg-pure-white p-2 shadow-[0_40px_80px_-40px_rgba(11,45,77,0.45)] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <AuthPanel />
        <div className="flex flex-col">
          <div className="flex justify-end px-4 pt-3 sm:px-6 sm:pt-5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-navy-600 transition-colors hover:bg-mint-50 hover:text-navy-900"
            >
              <ArrowLeft aria-hidden className="size-4" />
              Back to site
            </Link>
          </div>
          <main
            id="main"
            className="komputy-auth flex flex-1 items-center justify-center px-4 py-8 sm:px-8 lg:py-10"
          >
            {children}
          </main>
          <footer className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 pb-5 text-xs text-navy-500">
            <span>&copy; 2026 Komputy</span>
            <span aria-hidden>&middot;</span>
            <Link href="/legal/terms" className="hover:text-navy-900">
              Terms
            </Link>
            <span aria-hidden>&middot;</span>
            <Link href="/legal/privacy" className="hover:text-navy-900">
              Privacy
            </Link>
            <span aria-hidden>&middot;</span>
            <Link
              href="/updates"
              className="inline-flex items-center gap-1.5 hover:text-navy-900"
            >
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-green-400 opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex size-2 rounded-full bg-green-500" />
              </span>
              All systems normal
            </Link>
          </footer>
        </div>
      </div>
    </div>
  );
}
