"use client";

import { KomputyLogo } from "@/components/komputy/shared/komputy-logo";
import { SiteContainer } from "@/components/marketing/atoms/site-container";
import { navAuth, navItems, type NavItem } from "@/content/landing/nav";
import { cn } from "@/lib/utils";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

/**
 * Floating island nav: a white frosted pill that sticks 12px below the top, inside the fluid page width (logo near
 * the left edge, actions near the right). It takes no layout height, so the home hero card runs underneath it; other
 * pages offset their content (see MarketingLayout). Below `md` a menu button opens a rounded sheet under the pill.
 */
export function SiteNav({
  items = navItems,
  auth = navAuth,
  activePath,
}: {
  items?: NavItem[];
  auth?: typeof navAuth;
  /** Marks the matching link as the current page. */
  activePath?: string;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 h-0">
      <SiteContainer className="pt-5 sm:pt-7">
        <div
          className={cn(
            "flex h-14 items-center justify-between gap-4 rounded-2xl bg-pure-white/80 pl-4 pr-2 ring-1 ring-navy-900/[0.06] backdrop-blur-xl transition-shadow duration-300 sm:h-16 sm:pl-6 sm:pr-2.5",
            scrolled || open
              ? "shadow-[0_12px_32px_-12px_rgba(11,45,77,0.25)]"
              : "shadow-[0_4px_16px_-8px_rgba(11,45,77,0.12)]",
          )}
        >
          <a
            href={auth.homeHref}
            aria-label="Komputy home"
            className="shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <KomputyLogo className="[&>span:last-child]:text-xl [&_svg]:size-9" />
          </a>

          <div className="flex items-center gap-1.5">
            <nav
              aria-label="Main"
              className="mr-2 hidden border-r border-navy-100 pr-3 md:block"
            >
              <ul className="flex items-center gap-1">
                {items.map(({ name, href }) => {
                  const active = activePath === href;
                  return (
                    <li key={href}>
                      <a
                        href={href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex h-10 items-center rounded-xl px-4 text-[15px] font-medium transition-colors",
                          active
                            ? "bg-mint-100 text-navy-900"
                            : "text-navy-600 hover:bg-navy-50 hover:text-navy-900",
                        )}
                      >
                        {name}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
            <a
              href={auth.login.href}
              className="hidden h-10 items-center rounded-xl px-4 text-[15px] font-medium text-navy-700 transition-colors hover:bg-navy-50 hover:text-navy-900 min-[440px]:flex"
            >
              {auth.login.label}
            </a>
            <a
              href={auth.signup.href}
              className="flex h-10 items-center whitespace-nowrap rounded-xl bg-navy-900 px-4 text-[15px] font-medium text-pure-white transition-all hover:bg-navy-800 hover:ring-4 hover:ring-brand-200 sm:h-11 sm:px-5"
            >
              <span className="sm:hidden">{auth.signup.mobileLabel}</span>
              <span className="hidden sm:inline">{auth.signup.label}</span>
            </a>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="flex size-10 items-center justify-center rounded-xl text-navy-800 transition-colors hover:bg-navy-50 md:hidden"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {open && (
          <nav
            id="site-menu"
            aria-label="Main"
            className="animate-slide-up-fade mt-2 rounded-2xl bg-pure-white p-3 shadow-[0_16px_40px_-16px_rgba(11,45,77,0.3)] ring-1 ring-navy-900/[0.06] [--offset:-6px] md:hidden"
          >
            <ul>
              {items.map(({ name, href }) => (
                <li key={href}>
                  <a
                    href={href}
                    onClick={() => setOpen(false)}
                    aria-current={activePath === href ? "page" : undefined}
                    className="flex rounded-xl px-3 py-3 text-lg font-medium text-navy-800 hover:bg-navy-50 aria-[current=page]:bg-mint-100"
                  >
                    {name}
                  </a>
                </li>
              ))}
              <li className="min-[440px]:hidden">
                <a
                  href={auth.login.href}
                  className="flex rounded-xl px-3 py-3 text-lg font-medium text-navy-800 hover:bg-navy-50"
                >
                  {auth.login.label}
                </a>
              </li>
            </ul>
          </nav>
        )}
      </SiteContainer>
    </header>
  );
}
