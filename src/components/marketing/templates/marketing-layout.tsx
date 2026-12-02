import { SiteFooter } from "@/components/marketing/organisms/site-footer";
import { SiteNav } from "@/components/marketing/organisms/site-nav";
import type { ReactNode } from "react";

/**
 * Marketing page chrome. Forces the light palette (`light`) so the site's fixed colors never mix with the app's
 * `.dark` theme. Sections set their own solid backgrounds (pure white, ice, mint, navy) in a fixed rhythm.
 */
export function MarketingLayout({
  children,
  activePath,
}: {
  children: ReactNode;
  activePath?: string;
}) {
  return (
    <div className="light bg-pure-white text-navy-900">
      <SiteNav activePath={activePath} />
      {/* The island nav floats (no layout height); home runs its hero card under it, other pages start below it. */}
      <main
        className={
          activePath === "/" ||
          activePath === "/pricing" ||
          activePath === "/about" ||
          activePath === "/contact"
            ? undefined
            : "pt-20 sm:pt-24" /* full-bleed heroes run under the floating nav */
        }
      >
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
