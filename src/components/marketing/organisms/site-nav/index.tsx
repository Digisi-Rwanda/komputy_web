"use client";

import { KomputyLogo } from "@/components/komputy/shared/komputy-logo";
import { ProductMenu, ResourcesMenu } from "@/components/marketing/molecules/nav-menu-content";
import { navAuth, navItems, type NavItem } from "@/content/landing/nav";
import { cn } from "@/lib/utils";
import * as NavigationMenu from "@radix-ui/react-navigation-menu";
import { motion } from "motion/react";
import { useEffect, useRef, useState, type ComponentType } from "react";

const menus: Record<NonNullable<NavItem["menu"]>, ComponentType> = {
  product: ProductMenu,
  resources: ResourcesMenu,
};

const itemClass = cn(
  "relative group/item flex items-center rounded-md px-3 h-8 text-sm rounded-lg font-medium text-neutral-700 hover:text-neutral-900 transition-[color]",
  "dark:text-white/90 dark:hover:text-white",
  "data-[active=true]:bg-neutral-900/5 dark:data-[active=true]:bg-white/10",
  "group-data-[pill=true]/nav:data-[active=true]:bg-transparent",
);

const pillTransition = { type: "spring" as const, stiffness: 400, damping: 30, opacity: { duration: 0 } };

function pillFor(list: HTMLElement, el: Element) {
  const a = list.getBoundingClientRect();
  const b = el.getBoundingClientRect();
  return { left: b.left - a.left, width: b.width, opacity: 1 };
}

function Chevron() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="9" height="9" fill="none" viewBox="0 0 9 9" className="ml-1.5 size-2.5 text-neutral-700">
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M7.278 3.389 4.5 6.167 1.722 3.389"
        className="transition-transform duration-150 [transform-box:view-box] [transform-origin:center] [vector-effect:non-scaling-stroke] group-data-[state=open]/item:-scale-y-100"
      />
    </svg>
  );
}

/**
 * Sticky desktop nav (lg+). Hovering items slides a pill behind them; Products /
 * Resources open mega-menus in a shared, resizing viewport. Gains a blurred background after 40px of scroll.
 */
export function SiteNav({
  items = navItems,
  auth = navAuth,
  activePath,
}: {
  items?: NavItem[];
  auth?: typeof navAuth;
  /** Marks the matching top-level link active. */
  activePath?: string;
}) {
  const listRef = useRef<HTMLUListElement>(null);
  const [pill, setPill] = useState({ left: 0, width: 0, opacity: 0 });
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const movePill = (el: Element) => listRef.current && setPill(pillFor(listRef.current, el));
  const hidePill = () => setPill((p) => ({ ...p, opacity: 0 }));

  return (
    <div className="sticky inset-x-0 top-0 z-30 w-full transition-all">
      <div
        className={cn(
          "absolute inset-0 block border-b border-transparent transition-all",
          scrolled && "border-neutral-100 bg-white/75 backdrop-blur-lg dark:border-white/10 dark:bg-black/75",
        )}
      />
      <div className="relative mx-auto w-full max-w-screen-lg px-3 transition-[max-width,padding] duration-300 ease-in-out lg:px-4 xl:px-0">
        <div className="flex h-14 items-center justify-between">
          <div className="grow basis-0">
            <a className="block w-fit py-2 pr-2" href={auth.homeHref}>
              <div className="max-w-fit">
                <KomputyLogo />
              </div>
            </a>
          </div>
          <NavigationMenu.Root
            delayDuration={0}
            className="hidden lg:block"
            onValueChange={(value) => {
              if (!value && !listRef.current?.matches(":hover")) hidePill();
            }}
          >
            <NavigationMenu.List
              ref={listRef}
              data-pill={pill.opacity > 0 ? "true" : undefined}
              className="group/nav relative flex"
              onMouseLeave={() => {
                const open = listRef.current?.querySelector("[data-state=open]");
                if (open) movePill(open);
                else hidePill();
              }}
            >
              <motion.div
                className="pointer-events-none absolute top-0 h-8 rounded-lg bg-neutral-900/5 dark:bg-white/10"
                initial={false}
                animate={pill}
                transition={pillTransition}
              />
              {items
                .filter(({ mobileOnly }) => !mobileOnly)
                .map(({ name, href, menu }) => {
                  const Menu = menu && menus[menu];
                  const active = !!href && activePath === href;
                  return (
                    <NavigationMenu.Item key={name} value={name}>
                      {Menu ? (
                        <>
                          <NavigationMenu.Trigger asChild>
                            <button className={itemClass} data-active={active} onMouseEnter={(e) => movePill(e.currentTarget)}>
                              {name}
                              <Chevron />
                            </button>
                          </NavigationMenu.Trigger>
                          <NavigationMenu.Content className="data-[motion=from-start]:animate-enter-from-left data-[motion=from-end]:animate-enter-from-right data-[motion=to-start]:animate-exit-to-left data-[motion=to-end]:animate-exit-to-right absolute left-0 top-0">
                            <Menu />
                          </NavigationMenu.Content>
                        </>
                      ) : (
                        <a
                          id={`nav-${href}`}
                          href={href}
                          className={itemClass}
                          data-active={active}
                          onMouseEnter={(e) => movePill(e.currentTarget)}
                        >
                          {name}
                        </a>
                      )}
                    </NavigationMenu.Item>
                  );
                })}
            </NavigationMenu.List>
            <div className="absolute left-1/2 top-full mt-3 -translate-x-1/2">
              <NavigationMenu.Viewport
                className={cn(
                  "relative flex origin-top justify-start overflow-hidden rounded-[20px] border border-neutral-200 bg-white shadow-md dark:border-white/[0.15] dark:bg-black",
                  "data-[state=closed]:animate-scale-out-content data-[state=open]:animate-scale-in-content",
                  "h-[calc(var(--radix-navigation-menu-viewport-height)_+_2px)] w-[calc(var(--radix-navigation-menu-viewport-width)_+_2px)] transition-[width,height]",
                )}
              />
            </div>
          </NavigationMenu.Root>
          <div className="hidden grow basis-0 justify-end gap-2 lg:flex">
            <a
              href={auth.login.href}
              className="border-border-subtle bg-bg-default text-content-emphasis hover:bg-bg-muted focus-visible:border-border-emphasis data-[state=open]:border-border-emphasis data-[state=open]:ring-border-subtle animate-fade-in flex h-8 items-center rounded-lg border px-4 text-sm outline-none transition-all data-[state=open]:ring-4 dark:border-white/10 dark:bg-black dark:text-white dark:hover:bg-neutral-900"
            >
              {auth.login.label}
            </a>
            <a
              href={auth.signup.href}
              className="text-content-inverted hover:bg-inverted hover:ring-border-subtle animate-fade-in flex h-8 items-center rounded-lg border border-black bg-black px-4 text-sm transition-all hover:ring-4 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-50 dark:hover:ring-white/10"
            >
              {auth.signup.label}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
