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
        "border-border-subtle scrollbar-hide flex gap-1 overflow-x-auto border-b",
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
              "relative flex shrink-0 items-center gap-1.5 whitespace-nowrap px-1 pb-3 pt-1 text-sm transition-colors",
              "after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full",
              active
                ? "text-content-emphasis font-medium after:bg-bg-inverted"
                : "text-content-subtle hover:text-content-emphasis",
              focusRing,
            )}
          >
            <span className="hover:bg-bg-muted -mx-1 rounded-md px-2 py-1">{tab.name}</span>
            {tab.badge != null && (
              <span className="bg-bg-subtle text-content-default rounded-full px-1.5 text-xs tabular-nums">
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
