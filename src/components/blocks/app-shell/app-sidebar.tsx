"use client";

import { cn } from "@/lib/utils";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronDown, PanelLeft, X } from "lucide-react";
import {
  forwardRef,
  useState,
  type ComponentType,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import {
  NavLink,
  focusRing,
  useControllable,
  type RenderLink,
} from "./shared";

export type SidebarNavItem = {
  name: string;
  href: string;
  icon?: ComponentType<{ className?: string }>;
  /** Small trailing element, e.g. a count or "New" pill. */
  badge?: ReactNode;
  /** Nested items render as an expandable sub-list. */
  items?: SidebarNavItem[];
  onSelect?: () => void;
};

export type SidebarNavGroup = { name?: string; items: SidebarNavItem[] };

export interface AppSidebarProps
  extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  groups: SidebarNavGroup[];
  /** href of the current page; parents of the active item auto-expand. */
  activeHref?: string;
  /** Top slot, e.g. `<WorkspaceSwitcher />`. */
  header?: ReactNode;
  /** Bottom slot, e.g. a usage card or `<UserMenu />`. */
  footer?: ReactNode;
  renderLink?: RenderLink;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Mobile drawer state (below `lg`). */
  mobileOpen?: boolean;
  defaultMobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
}

const isActive = (item: SidebarNavItem, href?: string): boolean =>
  !!href &&
  (item.href === href || !!item.items?.some((i) => isActive(i, href)));

export const AppSidebar = forwardRef<HTMLElement, AppSidebarProps>(
  (
    {
      groups,
      activeHref,
      header,
      footer,
      renderLink,
      collapsed: collapsedProp,
      defaultCollapsed = false,
      onCollapsedChange,
      mobileOpen: mobileOpenProp,
      defaultMobileOpen = false,
      onMobileOpenChange,
      className,
      ...props
    },
    ref,
  ) => {
    const [collapsed, setCollapsed] = useControllable(
      collapsedProp,
      defaultCollapsed,
      onCollapsedChange,
    );
    const [mobileOpen, setMobileOpen] = useControllable(
      mobileOpenProp,
      defaultMobileOpen,
      onMobileOpenChange,
    );

    const body = (isCollapsed: boolean, onNavigate?: () => void) => (
      <SidebarBody
        {...{ groups, activeHref, header, footer, renderLink }}
        collapsed={isCollapsed}
        onNavigate={onNavigate}
      />
    );

    return (
      <>
        <aside
          ref={ref}
          data-collapsed={collapsed}
          className={cn(
            "bg-bg-muted relative isolate hidden shrink-0 flex-col overflow-hidden transition-[width] duration-200 ease-out motion-reduce:transition-none lg:flex",
            collapsed ? "w-16" : "w-60",
            className,
          )}
          {...props}
        >
          {/* soft teal light in the top corner, the same depth as the sign in panel */}
          <span aria-hidden className="pointer-events-none absolute -left-24 -top-24 size-64 rounded-full bg-brand-500/20 blur-[70px]" />
          {body(collapsed)}
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            className={cn(
              "text-content-subtle hover:bg-bg-subtle hover:text-content-emphasis absolute bottom-3 flex size-8 items-center justify-center rounded-full transition-colors",
              collapsed ? "left-1/2 -translate-x-1/2" : "right-3",
              focusRing,
            )}
          >
            <PanelLeft className="size-4" />
          </button>
        </aside>

        <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
          <Dialog.Portal>
            <Dialog.Overlay className="data-[state=open]:animate-fade-in fixed inset-0 z-50 bg-scrim/40 backdrop-blur-[2px] lg:hidden" />
            <Dialog.Content
              aria-describedby={undefined}
              className={cn("bg-bg-muted data-[state=open]:animate-slide-right-fade isolate fixed inset-y-0 left-0 z-50 flex w-[min(18rem,85vw)] flex-col overflow-hidden rounded-r-[24px] shadow-overlay outline-none lg:hidden", className)}
            >
              <Dialog.Title className="sr-only">Navigation</Dialog.Title>
              <span aria-hidden className="pointer-events-none absolute -left-24 -top-24 size-64 rounded-full bg-brand-500/20 blur-[70px]" />
              <Dialog.Close
                aria-label="Close navigation"
                className={cn(
                  "text-content-subtle hover:bg-bg-subtle absolute right-3 top-3.5 z-10 flex size-8 items-center justify-center rounded-lg",
                  focusRing,
                )}
              >
                <X className="size-4" />
              </Dialog.Close>
              {body(false, () => setMobileOpen(false))}
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </>
    );
  },
);
AppSidebar.displayName = "AppSidebar";

/** Button that opens the mobile drawer; place it in your top bar. */
export function SidebarMobileTrigger({
  onClick,
  className,
}: {
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Open navigation"
      className={cn(
        "text-content-default hover:bg-bg-muted flex size-8 items-center justify-center rounded-lg lg:hidden",
        focusRing,
        className,
      )}
    >
      <PanelLeft className="size-4" />
    </button>
  );
}

function SidebarBody({
  groups,
  activeHref,
  header,
  footer,
  renderLink,
  collapsed,
  onNavigate,
}: Pick<
  AppSidebarProps,
  "groups" | "activeHref" | "header" | "footer" | "renderLink"
> & { collapsed: boolean; onNavigate?: () => void }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {header && (
        <div className={cn("shrink-0 p-3", collapsed && "px-2")}>{header}</div>
      )}
      <nav
        aria-label="Main"
        className={cn(
          "scrollbar-hide flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-3 py-2",
          collapsed && "px-2",
        )}
      >
        {groups.map((group, i) => (
          <div key={group.name ?? i} className="flex flex-col gap-0.5">
            {group.name &&
              (collapsed ? (
                <div className="bg-border-subtle mx-auto mb-2 h-px w-6" />
              ) : (
                <p className="text-content-muted mb-2 px-2.5 text-[11px] font-semibold uppercase tracking-[0.12em]">
                  {group.name}
                </p>
              ))}
            {group.items.map((item) => (
              <SidebarItem
                key={item.href}
                item={item}
                activeHref={activeHref}
                renderLink={renderLink}
                collapsed={collapsed}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        ))}
      </nav>
      {footer && (
        <div className={cn("shrink-0 p-3 pb-14", collapsed && "hidden")}>
          {footer}
        </div>
      )}
      {(!footer || collapsed) && <div className="h-12 shrink-0" />}
    </div>
  );
}

function SidebarItem({
  item,
  activeHref,
  renderLink,
  collapsed,
  onNavigate,
  depth = 0,
}: {
  item: SidebarNavItem;
  activeHref?: string;
  renderLink?: RenderLink;
  collapsed: boolean;
  onNavigate?: () => void;
  depth?: number;
}) {
  const current = item.href === activeHref;
  const withinActive = isActive(item, activeHref);
  const hasChildren = !!item.items?.length && !collapsed;
  const [open, setOpen] = useState(withinActive);
  const Icon = item.icon;

  return (
    <div>
      <div className="group/item relative flex items-center">
        <NavLink
          href={item.href}
          renderLink={renderLink}
          aria-current={current ? "page" : undefined}
          aria-label={collapsed ? item.name : undefined}
          title={collapsed ? item.name : undefined}
          onClick={() => {
            item.onSelect?.();
            if (hasChildren) setOpen(true);
            onNavigate?.();
          }}
          className={cn(
            "text-content-default relative flex h-9 w-full min-w-0 items-center gap-2.5 rounded-xl px-2.5 text-sm transition-colors duration-100",
            "hover:bg-bg-subtle active:bg-bg-emphasis",
            current && "bg-bg-default text-content-emphasis font-medium shadow-sm hover:bg-bg-default before:absolute before:-left-3 before:top-1/2 before:h-4 before:w-[3px] before:-translate-y-1/2 before:rounded-r-full before:bg-brand-400",
            !current && withinActive && depth === 0 && "text-content-emphasis",
            collapsed && "justify-center px-0",
            hasChildren && "pr-8",
            focusRing,
          )}
        >
          {Icon && (
            <Icon
              className={cn(
                "size-4 shrink-0",
                current || withinActive
                  ? "text-content-emphasis"
                  : "text-content-subtle",
              )}
            />
          )}
          {!collapsed && <span className="truncate">{item.name}</span>}
          {!collapsed && item.badge && (
            <span className="ml-auto shrink-0">{item.badge}</span>
          )}
        </NavLink>
        {hasChildren && (
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-label={`${open ? "Collapse" : "Expand"} ${item.name}`}
            aria-expanded={open}
            className={cn(
              "text-content-subtle hover:text-content-emphasis absolute right-1 flex size-6 items-center justify-center rounded-md",
              focusRing,
            )}
          >
            <ChevronDown
              className={cn(
                "size-3.5 transition-transform duration-150",
                open && "rotate-180",
              )}
            />
          </button>
        )}
      </div>
      {hasChildren && open && (
        <div className="border-border-subtle ml-[1.0625rem] mt-0.5 flex flex-col gap-0.5 border-l pl-2">
          {item.items!.map((child) => (
            <SidebarItem
              key={child.href}
              item={child}
              activeHref={activeHref}
              renderLink={renderLink}
              collapsed={false}
              onNavigate={onNavigate}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}
