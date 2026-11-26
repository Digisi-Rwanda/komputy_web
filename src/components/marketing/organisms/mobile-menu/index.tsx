"use client";

import { KomputyLogo } from "@/components/komputy/shared/komputy-logo";
import { NavProductBadge } from "@/components/marketing/atoms/product-icon";
import { AnimatedSizeContainer } from "@/components/ui/animated-size-container";
import { navAuth, navItems, type NavChildItem, type NavItem } from "@/content/landing/nav";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

const lucide = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function MobileChildLink({
  item,
  setOpen,
  size = "normal",
}: {
  item: NavChildItem;
  setOpen: (open: boolean) => void;
  size?: "normal" | "small";
}) {
  const { title, description, href, icon: Icon, product, badge } = item;
  const iconClass = cn("size-5 text-neutral-700 grayscale", size === "small" && "size-4");
  return (
    <a href={href} onClick={() => setOpen(false)} className="flex w-full items-center gap-3">
      <div
        className={cn(
          "flex size-10 items-center justify-center rounded-lg border border-neutral-200 bg-gradient-to-t from-neutral-100",
          size === "small" && "size-8",
        )}
      >
        {product ? (
          <NavProductBadge product={product} size="md" />
        ) : Icon ? (
          <Icon className={iconClass} {...(size === "normal" ? { variant: "fill" as const } : {})} />
        ) : null}
      </div>
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-medium text-neutral-900">{title}</h2>
          {badge && <span className="rounded-md bg-neutral-200 px-1 text-xs font-semibold text-neutral-600">{badge}</span>}
        </div>
        {description && <p className="text-sm text-neutral-500">{description}</p>}
      </div>
    </a>
  );
}

function MobileNavItem({ name, href, childItems, setOpen }: NavItem & { setOpen: (open: boolean) => void }) {
  const [expanded, setExpanded] = useState(false);

  if (childItems)
    return (
      <li className="py-3">
        <AnimatedSizeContainer height>
          <button className="flex w-full justify-between" onClick={() => setExpanded(!expanded)}>
            <p className="font-semibold">{name}</p>
            <svg {...lucide} className={cn("lucide lucide-chevron-down h-5 w-5 text-neutral-500 transition-all dark:text-white/50", expanded && "rotate-180")}>
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
          {expanded && (
            <div className="grid grid-cols-1 gap-4 overflow-hidden py-4">
              {childItems.map((child, i) => (
                <MobileChildLink key={i} item={child} setOpen={setOpen} />
              ))}
            </div>
          )}
        </AnimatedSizeContainer>
      </li>
    );

  return href ? (
    <li className="py-3">
      <a href={href} onClick={() => setOpen(false)} className="flex w-full font-semibold capitalize">
        {name}
      </a>
    </li>
  ) : null;
}

const authBase = "flex h-8 w-fit items-center whitespace-nowrap rounded-lg border px-3 text-[0.8125rem]";

/** Below `lg`: fixed auth buttons + hamburger that opens a full-screen accordion menu. */
export function MobileMenu({ items = navItems, auth = navAuth }: { items?: NavItem[]; auth?: typeof navAuth }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "auto";
  }, [open]);

  return (
    <div className="fixed right-0 top-0 z-40 flex items-center gap-4 p-2.5 lg:hidden">
      <div className="animate-fade-in flex gap-2 max-[280px]:hidden">
        <a
          href={auth.login.href}
          className={cn(
            authBase,
            "border-border-subtle bg-bg-default text-content-emphasis hover:bg-bg-muted focus-visible:border-border-emphasis data-[state=open]:border-border-emphasis data-[state=open]:ring-border-subtle outline-none transition-all data-[state=open]:ring-4",
          )}
        >
          {auth.login.label}
        </a>
        <a
          href={auth.signup.href}
          className={cn(
            authBase,
            "text-content-inverted hover:bg-inverted hover:ring-border-subtle border-black bg-black transition-all hover:ring-4 dark:border-white dark:bg-white",
          )}
        >
          {auth.signup.mobileLabel}
        </a>
      </div>
      <button
        onClick={() => setOpen(!open)}
        aria-label={open ? "Close menu" : "Open menu"}
        className={cn(
          "z-30 rounded-full p-2 transition-colors duration-200 hover:bg-neutral-200 focus:outline-none active:bg-neutral-300 dark:hover:bg-white/20 dark:active:bg-white/30",
          open && "hover:bg-neutral-100 active:bg-neutral-200",
        )}
      >
        {open ? (
          <svg {...lucide} className="lucide lucide-x h-5 w-5 text-neutral-600 dark:text-white/70">
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        ) : (
          <svg {...lucide} className="lucide lucide-menu h-5 w-5 text-neutral-600 dark:text-white/70">
            <line x1="4" x2="20" y1="12" y2="12" />
            <line x1="4" x2="20" y1="6" y2="6" />
            <line x1="4" x2="20" y1="18" y2="18" />
          </svg>
        )}
      </button>
      {open && (
        <a href={auth.homeHref} onClick={() => setOpen(false)} className="fixed left-3 top-0 z-30 flex h-14 items-center pr-2">
          <KomputyLogo />
        </a>
      )}
      <nav
        className={cn(
          "fixed inset-0 z-20 hidden max-h-screen w-full overflow-y-auto bg-white px-5 py-16 lg:hidden dark:bg-black dark:text-white/70",
          open && "block",
        )}
      >
        <ul className="grid divide-y divide-neutral-200 dark:divide-white/[0.15]">
          {items.map((item) => (
            <MobileNavItem key={item.name} {...item} setOpen={setOpen} />
          ))}
          <li className="py-3 min-[281px]:hidden">
            <a href={auth.login.href} className="flex w-full font-semibold capitalize">
              {auth.login.label}
            </a>
          </li>
          <li className="py-3 min-[281px]:hidden">
            <a href={auth.signup.href} className="flex w-full font-semibold capitalize">
              {auth.signup.mobileLabel}
            </a>
          </li>
        </ul>
      </nav>
    </div>
  );
}
