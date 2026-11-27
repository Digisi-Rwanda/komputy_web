"use client";

import { GridPattern } from "@/components/marketing/atoms/grid-pattern";
import { navResources, type NavLinkItem } from "@/content/landing/nav";
import { cn } from "@/lib/utils";
import { Link as NavLink } from "@radix-ui/react-navigation-menu";
import type { ReactNode } from "react";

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

export function ResourcesMenu() {
  return (
    <div className="w-[360px] bg-neutral-50 dark:bg-white/[0.03]">
      <div className="relative">
        <div className="flex flex-col gap-0.5 rounded-b-[20px] bg-white p-4 dark:bg-black">
          {navResources.map((item) => (
            <MenuLink
              key={item.href}
              href={item.href}
              icon={<IconBox item={item} />}
              title={item.title}
              description={item.description}
            />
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
