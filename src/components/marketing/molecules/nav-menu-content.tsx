"use client";

import { GridPattern } from "@/components/marketing/atoms/grid-pattern";
import { NavProductBadge } from "@/components/marketing/atoms/product-icon";
import {
  navProductCards,
  navProductWideCards,
  navResourceColumns,
  navResources,
  type NavLinkItem,
} from "@/content/landing/nav";
import type { ProductId } from "@/content/landing/footer";
import { cn } from "@/lib/utils";
import { Link as NavLink } from "@radix-ui/react-navigation-menu";
import type { CSSProperties, ReactNode } from "react";

const sectionLabel = "text-xs uppercase text-neutral-500 dark:text-white/60";

/** ECL card graphic: three stage rows with provision bars. */
function EclGraphic() {
  const rows = [
    { stage: "Stage 1", value: "1.28M", w: "w-[30%]", c: "bg-green-400" },
    { stage: "Stage 2", value: "2.22M", w: "w-[52%]", c: "bg-amber-400" },
    { stage: "Stage 3", value: "4.87M", w: "w-[88%]", c: "bg-red-400" },
  ];
  return (
    <div className="flex flex-col gap-2 rounded-t-xl border border-b-0 border-neutral-200 bg-white p-3 shadow-sm">
      {rows.map((r) => (
        <div key={r.stage} className="flex items-center gap-2 text-xs">
          <span className="w-14 shrink-0 text-neutral-500">{r.stage}</span>
          <div className="h-2 grow rounded-full bg-neutral-100">
            <div className={cn("h-full rounded-full transition-[width] duration-500 group-hover:brightness-95", r.w, r.c)} />
          </div>
          <span className="w-10 shrink-0 text-right font-medium tabular-nums text-neutral-800">{r.value}</span>
        </div>
      ))}
    </div>
  );
}

/** Leases card graphic: roll forward columns. */
function LeasesGraphic() {
  const bars = [62, 74, 70, 82, 78, 90];
  return (
    <div className="flex h-full items-end gap-2 rounded-t-xl border border-b-0 border-neutral-200 bg-white px-3 pt-3 shadow-sm">
      {bars.map((h, i) => (
        <div key={i} className="flex grow flex-col justify-end self-stretch">
          <div className="rounded-t bg-violet-300 transition-colors group-hover:bg-violet-400" style={{ height: `${h}%` }} />
        </div>
      ))}
    </div>
  );
}

const graphics: Partial<Record<ProductId, ReactNode>> = { ecl: <EclGraphic />, leases: <LeasesGraphic /> };

/** Icon + title + one-line description row used in the Resources menu. */
function MenuLink({
  icon,
  title,
  description,
  href,
  className,
}: {
  icon: ReactNode;
  title: string;
  description?: string;
  href: string;
  className?: string;
}) {
  return (
    <NavLink asChild>
      <a
        href={href}
        className={cn(
          "group rounded-[8px] p-2 transition-colors hover:bg-neutral-50 active:bg-neutral-100 dark:hover:bg-white/[0.15] dark:active:bg-white/20",
          className,
        )}
      >
        <div className="flex items-center justify-between gap-3">
          {icon}
          <div className="flex-1">
            <p className="text-sm font-medium text-neutral-700 dark:text-white">{title}</p>
            {description && <p className="line-clamp-1 text-xs text-neutral-500 dark:text-white/60">{description}</p>}
          </div>
        </div>
      </a>
    </NavLink>
  );
}

function IconBox({ item }: { item: NavLinkItem }) {
  const Icon = item.icon;
  return (
    <div className="shrink-0 rounded-md border border-neutral-200 bg-white/50 p-2 dark:border-white/20 dark:bg-white/10">
      <Icon variant="fill" className="size-4 text-neutral-600 transition-colors dark:text-white/60" />
    </div>
  );
}

export function ProductMenu() {
  return (
    <div className="grid w-[820px] grid-cols-1 gap-4 p-4">
      <div className="grid grid-cols-2 gap-4">
        {navProductCards.map(({ product, title, description, href, color, graphicsContainerClassName }) => (
          <NavLink asChild key={title}>
            <a
              href={href}
              className="group relative flex flex-col overflow-hidden rounded-xl border border-neutral-100 bg-neutral-50 dark:border-white/20 dark:bg-white/10"
            >
              <GridPattern
                cellSize={60}
                patternOffset={[-51, -23]}
                className="[mask-image:linear-gradient(transparent,black,transparent)] dark:text-white/5"
              />
              <div className="relative p-5 pb-0">
                <NavProductBadge product={product} />
                <span className="mt-3 block text-sm font-medium text-neutral-900 dark:text-white">{title}</span>
                <p className="mt-2 max-w-56 text-sm text-neutral-500 dark:text-white/60">{description}</p>
              </div>
              <div className="relative mt-10 h-32 grow">
                <div
                  className={cn(
                    "absolute left-0 top-0 size-full grow overflow-hidden [mask-image:linear-gradient(black_50%,transparent)]",
                    graphicsContainerClassName,
                  )}
                >
                  <div className="relative size-full">{graphics[product]}</div>
                </div>
              </div>
              <div
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_100%,var(--color),transparent)] opacity-[0.07] transition-opacity duration-150 group-hover:opacity-15"
                style={{ "--color": color } as CSSProperties}
              />
            </a>
          </NavLink>
        ))}
      </div>
      <div className="grid grow grid-cols-2 gap-4">
        {navProductWideCards.map(({ product, title, description, href, badge }) => (
          <NavLink asChild key={title}>
            <a
              href={href}
              className="group relative flex flex-col justify-center rounded-xl border border-neutral-100 bg-neutral-50 transition-colors duration-150 hover:bg-neutral-100 active:bg-neutral-200 dark:border-white/20 dark:bg-white/10 dark:hover:bg-white/15 dark:active:bg-white/20"
            >
              <GridPattern
                cellSize={60}
                patternOffset={[-32, -49]}
                className="[mask-image:linear-gradient(90deg,transparent,black)] dark:text-white/5"
              />
              <div className="relative flex items-center gap-3 px-5 py-4">
                <NavProductBadge product={product} />
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-medium leading-none text-neutral-900 dark:text-white">{title}</span>
                    <span className="flex h-4 items-center rounded-md bg-neutral-200 px-1 text-xs font-semibold text-neutral-600">
                      {badge}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-neutral-500 dark:text-white/60">{description}</p>
                </div>
              </div>
            </a>
          </NavLink>
        ))}
      </div>
    </div>
  );
}

export function ResourcesMenu() {
  return (
    <div className="w-[820px] bg-neutral-50 dark:bg-white/[0.03]">
      <div className="relative">
        <div className="grid grid-cols-3 divide-x divide-neutral-200 rounded-b-[20px] bg-white dark:divide-white/20 dark:bg-black">
          {navResourceColumns.map(({ heading, titles }) => (
            <div key={heading} className="px-6 py-4">
              <p className={cn(sectionLabel, "mb-2")}>{heading}</p>
              <div className="flex flex-col gap-0.5">
                {navResources
                  .filter(({ title }) => titles.includes(title))
                  .map((item) => (
                    <MenuLink
                      key={item.href}
                      className="-mx-2"
                      href={item.href}
                      icon={<IconBox item={item} />}
                      title={item.title}
                      description={item.description}
                    />
                  ))}
              </div>
            </div>
          ))}
        </div>
        <div className="pointer-events-none absolute -inset-x-px bottom-0 h-5 overflow-hidden">
          <div className="absolute inset-x-0 bottom-0 h-10 rounded-b-[21px] border border-neutral-200 dark:border-white/20" />
        </div>
      </div>
      <NavLink asChild>
        <a
          href="/contact?topic=demo"
          className="group relative isolate flex items-center overflow-hidden bg-neutral-50 px-6 py-3 transition-colors duration-75 hover:bg-neutral-100 dark:bg-white/[0.03] dark:hover:bg-white/[0.06]"
        >
          <GridPattern
            cellSize={60}
            patternOffset={[-12, -32]}
            className="text-neutral-200/60 [mask-image:linear-gradient(90deg,transparent_20%,black)] dark:text-white/10"
          />
          <div className="relative flex flex-col justify-center">
            <span className="text-sm font-semibold text-neutral-900 dark:text-white">Book a demo</span>
            <p className="text-xs font-medium text-neutral-500 dark:text-white/60">
              See Komputy on your own data{" "}
              <span className="inline-block transition-transform duration-150 group-hover:translate-x-0.5">→</span>
            </p>
          </div>
        </a>
      </NavLink>
    </div>
  );
}
