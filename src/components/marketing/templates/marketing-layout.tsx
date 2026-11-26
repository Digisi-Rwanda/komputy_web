import { MobileMenu } from "@/components/marketing/organisms/mobile-menu";
import { SiteFooter } from "@/components/marketing/organisms/site-footer";
import { SiteNav } from "@/components/marketing/organisms/site-nav";
import type { ReactNode } from "react";

/**
 * Marketing page chrome. Forces the light palette (`light bg-white`) so the site's fixed
 * neutral colors never mix with the app's `.dark` theme.
 */
export function MarketingLayout({ children, activePath }: { children: ReactNode; activePath?: string }) {
  return (
    <div className="light bg-white text-neutral-950">
      <MobileMenu />
      <SiteNav activePath={activePath} />
      {children}
      <SiteFooter />
    </div>
  );
}
