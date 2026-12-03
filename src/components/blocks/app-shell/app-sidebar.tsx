"use client";

import { cn } from "@/lib/utils";
import * as Dialog from "@radix-ui/react-dialog";
import * as Tooltip from "@radix-ui/react-tooltip";
import { ChevronsLeft, ChevronsRight, Lock, PanelLeft, PanelLeftClose, Search, X } from "lucide-react";
import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { NavLink, focusRing, useControllable, type RenderLink } from "./shared";

type IconType = ComponentType<{ className?: string }>;

export type SidebarNavItem = {
  name: string;
  href: string;
  icon?: IconType;
  /** Small trailing element, e.g. a count or "Soon" pill. */
  badge?: ReactNode;
  onSelect?: () => void;
};

export type SidebarNavGroup = { name?: string; items: SidebarNavItem[] };

/** One rail icon and the panel of pages it opens. */
export type SidebarSection = {
  id: string;
  name: string;
  /** Where the rail icon goes (desktop). */
  href: string;
  icon: IconType;
  /** Chip beside the panel title, e.g. "Trial". */
  chip?: ReactNode;
  /** Short status for the rail tooltip, e.g. "Coming soon". */
  status?: string;
  locked?: boolean;
  /** Small attention dot on the rail icon. */
  dot?: boolean;
  groups: SidebarNavGroup[];
  /** Shown under the links, e.g. a coming soon card. */
  note?: ReactNode;
};

export interface AppSidebarProps extends Omit<
  HTMLAttributes<HTMLElement>,
  "children"
> {
  sections: SidebarSection[];
  /** href of the current page. */
  activeHref?: string;
  /** Section shown when the current page is not in any section. */
  fallbackSection?: string;
  /** Top of the rail, e.g. the logo mark. */
  brand?: ReactNode;
  /** Top of the panel, e.g. `<WorkspaceSwitcher />`. */
  header?: ReactNode;
  /** Bottom of the panel, e.g. a usage card. */
  footer?: ReactNode;
  /** Bottom of the rail, e.g. help, bell, avatar. */
  railFooter?: ReactNode;
  /** Opens search (the panel search pill). */
  onSearch?: () => void;
  renderLink?: RenderLink;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Mobile drawer state (below `lg`). */
  mobileOpen?: boolean;
  defaultMobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
}

const inSection = (s: SidebarSection, href?: string) =>
  !!href && s.groups.some((g) => g.items.some((i) => i.href === href));

// later sections win, so a product page lights its product, not the hub list that also links to it
const sectionFor = (
  sections: SidebarSection[],
  href?: string,
  fallback?: string,
) =>
  [...sections].reverse().find((s) => inSection(s, href))?.id ??
  fallback ??
  sections[0]?.id;

const COLLAPSE_KEY = "komputy.sidebar.collapsed";
const WIDE_KEY = "komputy.sidebar.wide";

/** True when the rail shows names beside its icons (desktop only). */
const RailWide = createContext(false);
export const useRailWide = () => useContext(RailWide);

// The rail sits one step darker than the panel; the panel colour also frames the content card.
const RAIL = "bg-navy-900";
const PANEL = "bg-navy-800";

export const AppSidebar = forwardRef<HTMLElement, AppSidebarProps>(
  (
    {
      sections,
      activeHref,
      fallbackSection,
      brand,
      header,
      footer,
      railFooter,
      onSearch,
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
    const active = sectionFor(sections, activeHref, fallbackSection);
    // drawer: tapping a rail icon previews that section's pages without navigating
    const [view, setView] = useState(active);
    useEffect(() => setView(active), [active, mobileOpen]);

    // remember the collapsed panel between visits
    useEffect(() => {
      if (
        collapsedProp === undefined &&
        localStorage.getItem(COLLAPSE_KEY) === "1"
      )
        setCollapsed(true);
      if (localStorage.getItem(WIDE_KEY) === "1") setWide(true);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const [wide, setWide] = useState(false);
    const toggleWide = () => {
      localStorage.setItem(WIDE_KEY, wide ? "0" : "1");
      setWide(!wide);
    };
    const toggle = () => {
      localStorage.setItem(COLLAPSE_KEY, collapsed ? "0" : "1");
      setCollapsed(!collapsed);
    };

    const section = (id?: string) =>
      sections.find((s) => s.id === id) ?? sections[0];

    const panel = (id: string | undefined, onNavigate?: () => void) => {
      const s = section(id);
      return s ? (
        <Panel
          key={s.id}
          section={s}
          activeHref={activeHref}
          header={header}
          footer={footer}
          onSearch={
            onSearch &&
            (() => {
              onNavigate?.();
              onSearch();
            })
          }
          renderLink={renderLink}
          onNavigate={onNavigate}
        />
      ) : null;
    };

    return (
      <Tooltip.Provider delayDuration={300} disableHoverableContent>
        <aside
          ref={ref}
          data-collapsed={collapsed}
          className={cn("relative isolate hidden shrink-0 lg:flex", className)}
          {...props}
        >
          <RailWide.Provider value={wide}>
          <Rail
            sections={sections}
            active={active}
            brand={brand}
            footer={railFooter}
            renderLink={renderLink}
            extra={
              <>
              <RailButton
                label={wide ? "Show icons only" : "Show names"}
                onClick={toggleWide}
                pressed={wide}
              >
                {wide ? <ChevronsLeft className="size-[18px] shrink-0" /> : <ChevronsRight className="size-[18px] shrink-0" />}
              </RailButton>
              <RailButton
                label={collapsed ? "Show menu" : "Hide menu"}
                onClick={toggle}
                pressed={!collapsed}
              >
                {collapsed ? (
                  <PanelLeft className="size-[18px]" />
                ) : (
                  <PanelLeftClose className="size-[18px]" />
                )}
              </RailButton>
              </>
            }
          />
          </RailWide.Provider>
          <div
            className={cn(
              PANEL,
              "relative overflow-hidden transition-[width] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
              collapsed ? "w-0" : "w-[248px]",
            )}
            aria-hidden={collapsed || undefined}
            inert={collapsed || undefined}
          >
            <div className="flex h-full w-[248px] flex-col">
              {panel(active)}
            </div>
          </div>
        </aside>

        <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
          <Dialog.Portal>
            <Dialog.Overlay className="data-[state=open]:animate-fade-in fixed inset-0 z-50 bg-scrim/50 backdrop-blur-[2px] lg:hidden" />
            <Dialog.Content
              aria-describedby={undefined}
              className={cn(
                PANEL,
                "data-[state=open]:animate-slide-right-fade fixed inset-y-0 left-0 z-50 flex w-[min(320px,92vw)] overflow-hidden rounded-r-[24px] shadow-overlay outline-none lg:hidden",
                className,
              )}
            >
              <Dialog.Title className="sr-only">Navigation</Dialog.Title>
              <Rail
                sections={sections}
                active={view}
                brand={brand}
                renderLink={renderLink}
                onPick={setView}
                extra={
                  <Dialog.Close asChild>
                    <RailButton label="Close navigation">
                      <X className="size-[18px]" />
                    </RailButton>
                  </Dialog.Close>
                }
              />
              <div className="flex min-w-0 flex-1 flex-col">
                {panel(view, () => setMobileOpen(false))}
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </Tooltip.Provider>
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
        "text-content-default hover:bg-bg-subtle flex size-9 items-center justify-center rounded-full lg:hidden",
        focusRing,
        className,
      )}
    >
      <PanelLeft className="size-4" />
    </button>
  );
}

// wide rail: full-width rows with the name beside the icon
export const railWideTile = "h-10 w-full justify-start gap-3 px-3.5";
const railTile =
  "relative flex size-11 items-center justify-center rounded-2xl text-white/80 transition-[background-color,color,transform] duration-150 hover:bg-white/[0.07] hover:text-white active:scale-[0.96] motion-reduce:active:scale-100 outline-none focus-visible:ring-2 focus-visible:ring-brand-400";

function Tip({
  label,
  sub,
  children,
  disabled,
}: {
  label: string;
  sub?: string;
  children: ReactNode;
  disabled?: boolean;
}) {
  if (disabled) return <>{children}</>;
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="right"
          sideOffset={10}
          className="data-[state=delayed-open]:animate-fade-in z-[60] rounded-xl bg-navy-900 px-3 py-1.5 text-[13px] font-medium text-white shadow-pop ring-1 ring-white/10"
        >
          {label}
          {sub && (
            <span className="ml-1.5 font-normal text-white/55">{sub}</span>
          )}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

/** Rail button for non-navigation actions (collapse, close, help, bell wrappers). */
export const RailButton = forwardRef<
  HTMLButtonElement,
  {
    label: string;
    pressed?: boolean;
    children: ReactNode;
  } & HTMLAttributes<HTMLButtonElement>
>(({ label, pressed, children, className, ...rest }, ref) => {
  const wide = useRailWide();
  const button = (
    <button
      ref={ref}
      type="button"
      aria-label={wide ? undefined : label}
      aria-pressed={pressed}
      className={cn(railTile, wide && railWideTile, className)}
      {...rest}
    >
      {children}
      {wide && <span className="truncate text-sm">{label}</span>}
    </button>
  );
  return wide ? button : <Tip label={label}>{button}</Tip>;
});
RailButton.displayName = "RailButton";

function Rail({
  sections,
  active,
  brand,
  footer,
  extra,
  renderLink,
  onPick,
}: {
  sections: SidebarSection[];
  active?: string;
  brand?: ReactNode;
  footer?: ReactNode;
  extra?: ReactNode;
  renderLink?: RenderLink;
  /** Drawer mode: pick a section instead of navigating. */
  onPick?: (id: string) => void;
}) {
  const wide = useRailWide();
  return (
    <div
      className={cn(
        RAIL,
        "relative flex shrink-0 flex-col border-r border-white/[0.06] py-3 transition-[width] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
        wide ? "w-[232px] items-stretch px-3" : "w-[72px] items-center",
      )}
    >
      {/* soft teal light in the top corner, the same depth as the sign in panel */}
      <span
        aria-hidden
        className="pointer-events-none absolute -left-20 -top-24 size-56 rounded-full bg-brand-500/20 blur-[70px]"
      />
      {brand && (
        <div className={cn("relative mb-4 flex h-11 items-center", wide && "px-2")}>{brand}</div>
      )}
      <nav
        aria-label="Sections"
        className={cn("scrollbar-hide relative flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto overflow-x-hidden", wide ? "items-stretch" : "items-center")}
      >
        {sections.map((s, i) => {
          const on = s.id === active;
          const Icon = s.icon;
          const inner = (
            <>
              <Icon className="size-[19px] shrink-0" />
              {wide && <span className="min-w-0 flex-1 truncate text-left text-sm">{s.name}</span>}
              {wide && s.status && <span className="shrink-0 rounded-full bg-white/[0.08] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white/55">{s.status === "Coming soon" ? "Soon" : s.status}</span>}
              {s.locked && !wide && (
                <span className="absolute bottom-1 right-1 flex size-4 items-center justify-center rounded-full bg-navy-900 ring-1 ring-white/10">
                  <Lock className="size-2.5 text-white/60" />
                </span>
              )}
              {s.dot && (
                <span className="absolute right-2 top-2 size-2 rounded-full bg-brand-400 ring-2 ring-navy-900" />
              )}
            </>
          );
          const cls = cn(
            railTile,
            wide && railWideTile,
            on &&
              "bg-brand-400/[0.14] text-brand-300 hover:bg-brand-400/20 hover:text-brand-200",
            s.locked && !on && "text-white/60",
            // teal marker on the rail edge for the current section
            wide ? "before:-left-3" : "before:-left-[14px]",
            "before:absolute before:top-1/2 before:h-5 before:w-[3px] before:-translate-y-1/2 before:rounded-r-full before:bg-brand-400 before:transition-[opacity,transform] before:duration-200",
            on ? "before:opacity-100" : "before:scale-y-0 before:opacity-0",
          );
          // the last section is the workspace admin group: set it apart
          const divider = i === sections.length - 1 && sections.length > 2 && (
            <span aria-hidden className={cn("my-1.5 h-px bg-white/10", wide ? "mx-2" : "w-7")} />
          );
          return (
            <div key={s.id} className={cn("flex flex-col", wide ? "items-stretch" : "items-center")}>
              {divider}
              {onPick ? (
                // drawer (touch): no tooltips, a tap previews the section
                <button
                  type="button"
                  aria-label={s.name}
                  aria-current={on || undefined}
                  onClick={() => onPick(s.id)}
                  className={cls}
                >
                  {inner}
                </button>
              ) : (
                <Tip label={s.name} sub={s.status} disabled={wide}>
                  <span className={cn("inline-flex", wide && "flex")}>
                    <NavLink
                      href={s.href}
                      renderLink={renderLink}
                      aria-label={wide ? undefined : s.name}
                      className={cn(cls, wide && "w-full")}
                      {...(on ? { "aria-current": "true" as "page" } : {})}
                    >
                      {inner}
                    </NavLink>
                  </span>
                </Tip>
              )}
            </div>
          );
        })}
      </nav>
      <div className={cn("relative mt-3 flex flex-col gap-1.5", wide ? "items-stretch" : "items-center")}>
        {extra}
        {footer}
      </div>
    </div>
  );
}

function Panel({
  section,
  activeHref,
  header,
  footer,
  onSearch,
  renderLink,
  onNavigate,
}: {
  section: SidebarSection;
  activeHref?: string;
  header?: ReactNode;
  footer?: ReactNode;
  onSearch?: () => void;
  renderLink?: RenderLink;
  onNavigate?: () => void;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<{ top: number; height: number } | null>(null);
  const [glide, setGlide] = useState(false);

  // one tab element slides to the current link (measured, so it follows any list length)
  useLayoutEffect(() => {
    const measure = () => {
      const el = listRef.current?.querySelector<HTMLElement>(
        "[data-nav-link][aria-current=page]",
      );
      setTab(el ? { top: el.offsetTop, height: el.offsetHeight } : null);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (listRef.current) ro.observe(listRef.current);
    return () => ro.disconnect();
  }, [activeHref, section]);
  // no slide on first paint, only between pages
  useEffect(() => {
    if (!tab || glide) return;
    const id = requestAnimationFrame(() => setGlide(true));
    return () => cancelAnimationFrame(id);
  }, [tab, glide]);

  return (
    <div className="motion-safe:animate-slide-up-fade flex min-h-0 flex-1 flex-col [--offset:6px] [animation-duration:260ms]">
      {header && <div className="shrink-0 px-3 pb-2 pt-3">{header}</div>}
      {onSearch && (
        <div className="shrink-0 px-3 pb-3">
          <button
            type="button"
            onClick={onSearch}
            className="group flex h-10 w-full items-center gap-2.5 rounded-xl bg-white/[0.05] px-3 text-sm text-white/75 ring-1 ring-inset ring-white/[0.12] transition-colors hover:bg-white/[0.08] hover:text-white/80 outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
          >
            <Search className="size-4 shrink-0" aria-hidden />
            <span className="flex-1 text-left">Search</span>
            <kbd className="flex size-6 items-center justify-center rounded-md bg-white/[0.06] font-sans text-xs text-white/75 ring-1 ring-inset ring-white/15">
              /
            </kbd>
          </button>
        </div>
      )}

      <div className="flex shrink-0 items-center gap-2 px-5 pb-1 pt-2">
        <h2 className="font-display min-w-0 flex-1 truncate text-[15px] font-medium tracking-[-0.01em] text-white">
          {section.name}
        </h2>
        {section.chip}
      </div>

      <nav
        aria-label={section.name}
        className="scrollbar-hide min-h-0 flex-1 overflow-y-auto pb-4"
      >
        <div ref={listRef} className="relative flex flex-col gap-4 pl-3 pt-2">
          {tab && (
            <span
              aria-hidden
              className={cn(
                "pointer-events-none absolute left-3 bg-mint-50",
                // desktop: the tab runs to the edge and flows into the content card; drawer: a plain pill
                onNavigate ? "right-3 rounded-xl" : "nav-tab right-0 rounded-l-xl",
                glide &&
                  "transition-[transform,height] duration-[280ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
              )}
              style={{
                transform: `translateY(${tab.top}px)`,
                height: tab.height,
                top: 0,
              }}
            />
          )}
          {section.groups.map((g, gi) => (
            <div key={g.name ?? gi} className="flex flex-col gap-0.5">
              {g.name && (
                <p className="mb-1 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/60">
                  {g.name}
                </p>
              )}
              {g.items.map((item) => {
                const current = item.href === activeHref;
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.href}
                    href={item.href}
                    renderLink={renderLink}
                    data-nav-link=""
                    aria-current={current ? "page" : undefined}
                    onClick={() => {
                      item.onSelect?.();
                      onNavigate?.();
                    }}
                    className={cn(
                      "relative z-10 mr-3 flex h-10 min-w-0 items-center gap-3 rounded-xl px-3 text-[14px] transition-colors duration-200",
                      current
                        ? "font-medium text-navy-900"
                        : "text-white/90 hover:bg-white/[0.08] hover:text-white",
                      // before the tab is measured (first paint), the link carries the tab colour itself
                      current && !tab && "bg-mint-50",
                      "outline-none focus-visible:ring-2 focus-visible:ring-brand-400",
                    )}
                  >
                    {Icon && (
                      <Icon
                        className={cn(
                          "size-[18px] shrink-0 transition-colors duration-200",
                          current ? "text-brand-600" : "text-brand-200/90",
                        )}
                      />
                    )}
                    <span className="truncate">{item.name}</span>
                    {item.badge && (
                      <span className="ml-auto shrink-0">{item.badge}</span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          ))}
          {section.note && <div className="mr-3">{section.note}</div>}
        </div>
      </nav>

      {footer && <div className="shrink-0 px-3 pb-3">{footer}</div>}
    </div>
  );
}
