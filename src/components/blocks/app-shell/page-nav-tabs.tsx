import { cn } from "@/lib/utils";
import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { NavLink, focusRing, type RenderLink } from "./shared";

export type PageNavTab = {
  name: string;
  href: string;
  /** Count or status shown after the label. */
  badge?: ReactNode;
  onSelect?: () => void;
};

export interface PageNavTabsProps extends HTMLAttributes<HTMLElement> {
  tabs: PageNavTab[];
  activeHref?: string;
  renderLink?: RenderLink;
}

/** Underlined route tabs that sit under a page header. Scrolls horizontally on small screens. */
export const PageNavTabs = forwardRef<HTMLElement, PageNavTabsProps>(
  ({ tabs, activeHref, renderLink, className, ...props }, ref) => (
    <nav
      ref={ref}
      className={cn(
        "scrollbar-hide bg-bg-subtle flex w-fit max-w-full gap-1 overflow-x-auto rounded-full p-1 ring-1 ring-inset ring-navy-900/[0.06]",
        className,
      )}
      {...props}
    >
      {tabs.map((tab) => {
        const active = tab.href === activeHref;
        return (
          <NavLink
            key={tab.href}
            href={tab.href}
            renderLink={renderLink}
            onClick={tab.onSelect}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-sm transition-[background-color,color,box-shadow] duration-150 motion-reduce:transition-none",
              active
                ? "bg-bg-default text-content-emphasis font-medium shadow-card ring-1 ring-navy-900/5"
                : "text-content-subtle hover:bg-bg-default/60 hover:text-content-emphasis",
              focusRing,
            )}
          >
            <span>{tab.name}</span>
            {tab.badge != null && (
              <span className="bg-mint-100 text-brand-800 rounded-full px-1.5 text-[11px] font-semibold tabular-nums">
                {tab.badge}
              </span>
            )}
          </NavLink>
        );
      })}
    </nav>
  ),
);
PageNavTabs.displayName = "PageNavTabs";
